# Step 5: capture-and-download

## 읽어야 할 파일

먼저 아래 파일들을 읽고 프로젝트의 아키텍처와 설계 의도를 파악하라:

- `/docs/ARCHITECTURE.md` — html2canvas 안전 실행 코드, 동시 다운로드 방지, iOS Safari 처리, 브라우저 캔버스 크기 제한 표
- `/docs/ADR.md` — ADR-004 (CSS scale vs export DOM), ADR-007 (fonts.ready), ADR-008 (iOS fallback)
- `/docs/UI_GUIDE.md` — § ⑤ 다운로드 버튼 상태별 스타일
- `src/types/editor.ts` — `ImageMode`, `ValidationError`
- `src/lib/canvas.ts` — `DESIGN_TOKENS.canvas.exportScale`, `toFilename`
- `src/components/canvas/ThumbnailCanvas.tsx` — hidden prop 패턴 (이전 step 결과)
- `src/components/canvas/DetailCanvas.tsx` — hidden prop 패턴 (이전 step 결과)

## 작업

### `src/hooks/useHtml2Canvas.ts`

시그니처:
```ts
function useHtml2Canvas(): {
  capture:     (el: HTMLElement, filename: string) => Promise<void>
  isCapturing: boolean
  captureError: 'canvas_capture_failed' | null
}
```

`capture(el, filename)` 내부 흐름 (ARCHITECTURE.md 코드 패턴 참조):
1. `if (isCapturing) return` — 중복 실행 차단
2. `captureError` null로 초기화
3. `setIsCapturing(true)`
4. `await document.fonts.ready` — ADR-007
5. SVG `<image>` 요소 수집 → `Promise.all` 로드 완료 대기
6. `html2canvas(el, { scale: DESIGN_TOKENS.canvas.exportScale, useCORS: false, logging: false })`
7. `canvas.toDataURL('image/png')` → `downloadPng(dataUrl, filename)`
8. `catch` → `setCaptureError('canvas_capture_failed')`
9. `finally` → `setIsCapturing(false)`

`downloadPng(dataUrl, filename)` (모듈 내부 헬퍼):
- iOS 감지: `/iphone|ipad|ipod/i.test(navigator.userAgent)` → `window.open(dataUrl, '_blank')` (ADR-008)
- 그 외: `document.createElement('a')`, `href = dataUrl`, `download = filename`, `.click()`

### `src/components/ui/DownloadButton.tsx`

Props:
```ts
interface DownloadButtonProps {
  canvasRef:   React.RefObject<HTMLDivElement>
  mode:        ImageMode
  projectName: string
  disabled:    boolean
}
```

- `useHtml2Canvas()` 훅 사용
- 클릭 핸들러: `capture(canvasRef.current!, toFilename(projectName, mode))`
- 상태별 스타일 (UI_GUIDE.md § ⑤ 명세 그대로):
  - **활성**: `rounded-md bg-white text-black text-sm font-medium hover:bg-[#e5e5e5] px-5 py-2`
  - **비활성** (`disabled=true` or `isCapturing=false`인데 이미지 없음): `bg-[--bg-card] text-[--text-disabled] border border-[--border-default] cursor-not-allowed` — `opacity` 사용 금지
  - **처리 중** (`isCapturing=true`): 활성 스타일 유지 + HTML `disabled` 속성 + 텍스트 "저장 중..."
- `captureError`가 있을 때: 버튼 하단에 인라인 에러 메시지 (`text-[--semantic-error] text-xs mt-1.5`)
- 다음 클릭 시 에러 초기화 (`captureError`를 null로 reset 후 capture 시도)

## Acceptance Criteria

```bash
npm run build  # 컴파일 에러 없음
npm run lint   # lint 에러 없음
```

수동 확인 (브라우저):
- 이미지 업로드 후 다운로드 버튼 클릭 → PNG 다운로드됨
- 파일명: `{slug}-thumbnail.png` 또는 `{slug}-detail.png`
- 다운로드 중 버튼 텍스트 "저장 중..." → 완료 후 "PNG 저장" 복원
- 다운로드 중 버튼 재클릭 → 두 번째 캡처 시작 안 됨
- 이미지 편집 툴로 확인: 썸네일 PNG 크기 2400×1500, 상세 PNG 크기 3200×1800

## 검증 절차

1. 위 AC 커맨드를 실행한다.
2. 아키텍처 체크리스트:
   - `html2canvas`의 `scale` 옵션이 `DESIGN_TOKENS.canvas.exportScale` (값 2)인가? 리터럴 `2` 직접 사용 금지
   - `isCapturing` guard가 함수 최상단에 있는가?
   - 비활성 버튼 스타일에 `opacity`가 사용되지 않는가?
3. `phases/0-mvp/index.json`의 step 5 업데이트:
   - 성공 → `"status": "completed"`, `"summary": "useHtml2Canvas 훅(fonts.ready·중복방지·iOS fallback) 구현, DownloadButton 3상태 스타일 구현, 2×해상도 PNG export 확인"`
   - 3회 재시도 후 실패 → `"status": "error"`, `"error_message": "구체적 에러"`

## 금지사항

- `html2canvas` scale을 `2` 이상의 값으로 올리지 마라. 이유: ADR-004. scale:3 시 상세 모드 export가 4800×2700 = 12,960,000 px²으로 iOS Safari의 4096×4096 한도를 초과한다.
- `document.fonts.ready` 대기를 빼지 마라. 이유: ADR-007. 폰트 로드 전 캡처하면 결과물에서 시스템 fallback 폰트가 사용된다.
- 다운로드 비활성 상태를 `opacity: 0.5`로 처리하지 마라. 이유: UI_GUIDE.md § ⑤. 색상 자체를 변경해야 비활성임이 명확하게 전달된다.
- `capture()` 결과를 기다리지 않고 두 번 연속 호출할 수 없도록 guard를 반드시 유지하라. 이유: 중복 다운로드 방지. guard 없으면 같은 PNG가 두 번 생성·다운로드된다.
