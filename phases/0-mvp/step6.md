# Step 6: editor-assembly

## 읽어야 할 파일

먼저 아래 파일들을 읽고 프로젝트의 아키텍처와 설계 의도를 파악하라:

- `/docs/UI_GUIDE.md` — 앱 레이아웃 다이어그램, ① ModeToggle, ③ TextInput, ④ BackgroundPicker 명세 전체
- `/docs/ARCHITECTURE.md` — EditorState 상태 관리, 데이터 흐름, calculatePreviewScale 사용 방식
- `/docs/DESIGN.md` — § 3 간격 시스템 (`space-px-panel`, `space-py-section`)
- `src/types/editor.ts` — `EditorState` 전체 인터페이스
- `src/lib/canvas.ts` — `DESIGN_TOKENS`, `calculatePreviewScale`
- `src/components/canvas/ThumbnailCanvas.tsx` — Props, hidden 패턴
- `src/components/canvas/DetailCanvas.tsx` — Props, hidden 패턴
- `src/components/editor/ImageUploader.tsx` — Props
- `src/components/ui/DownloadButton.tsx` — Props

이전 step들에서 만들어진 모든 컴포넌트와 훅의 인터페이스를 파악한 뒤 조립한다.

## 작업

### `src/components/editor/ModeToggle.tsx`

Props:
```ts
interface ModeToggleProps {
  mode:     ImageMode
  onChange: (m: ImageMode) => void
}
```

- 2-segment pill: 외부 `rounded-lg bg-[--bg-card] p-1 flex`, 세그먼트 `rounded-md px-3 py-1.5 text-sm`
- 선택됨: `bg-[--bg-hover] text-[--text-primary] font-medium`
- 미선택: `text-[--text-tertiary] hover:text-[--text-secondary]`
- 전환 transition: `transition-colors duration-100`
- 접근성: `role="tablist"`, 각 버튼에 `role="tab"`, 키보드 `←`/`→` 로 전환

### `src/components/editor/TextInput.tsx`

Props:
```ts
interface TextInputProps {
  label:       string
  value:       string
  onChange:    (v: string) => void
  maxLength:   number
  multiline?:  boolean   // true면 textarea, false면 input
  placeholder?: string
}
```

- maxLength 강제 (`maxLength` 속성)
- 글자 수 카운터 (`{value.length}/{maxLength}`):
  - 기본: `text-[--text-disabled]`
  - `value.length >= 25` (프로젝트명 기준): `text-[--text-tertiary]`
  - `value.length >= maxLength - 2`: `text-[--semantic-error]`
- `onChange` 호출 전 `v.replace(/\n/g, ' ')` sanitize
- `multiline=true` 시 `<textarea rows={2} className="resize-none" />`
- 스타일: UI_GUIDE.md § ③ TextInput 명세 그대로

### `src/components/editor/BackgroundPicker.tsx`

Props:
```ts
interface BackgroundPickerProps {
  value:    BackgroundPreset
  onChange: (v: BackgroundPreset) => void
}
```

- 3개 프리셋 가로 배열 (`flex gap-2`)
- 각 버튼: `w-14 h-9 rounded-sm`
- 미리보기: 실제 캔버스와 동일한 SVG background-image 적용 (BackgroundLayer와 같은 data URL)
- 선택됨: `ring-1 ring-white ring-offset-1 ring-offset-[--bg-panel]`
- 미선택: `border border-[--border-default] hover:border-[--border-strong]`

### `src/app/page.tsx` — 에디터 조립

전체 구조:
```
"use client"

const [state, setState] = useState<EditorState>({
  mode:         'thumbnail',
  mobileImage:  null,
  desktopImage: null,
  projectName:  '',
  projectDesc:  '',
  background:   'dark-flat',
})
```

레이아웃 (UI_GUIDE.md 다이어그램 참조):
- 최외곽: `flex flex-col h-screen` (100vh, 스크롤 없음)
- 헤더: `h-12 flex items-center px-4 border-b border-[--border-default]`, 앱 타이틀 "Snapframe" `text-sm font-semibold text-[--text-primary]`
- 본문: `flex flex-1 overflow-hidden`
  - 설정 패널: `w-72 flex-shrink-0 overflow-y-auto border-r border-[--border-default] bg-[--bg-panel]`
  - 캔버스 영역: `flex-1 flex flex-col`
    - 프리뷰 영역: `flex-1 flex items-center justify-center bg-[--canvas-preview-bg]`
    - 하단 바: `h-14 flex items-center justify-end px-4 border-t border-[--border-default]`

설정 패널 섹션 순서: ModeToggle → 모바일 업로드 → 데스크탑 업로드 → 텍스트 입력(프로젝트명·설명) → BackgroundPicker
각 섹션: `border-b border-[--border-default] px-4 py-4`
섹션 제목: `text-xs font-medium text-[--text-tertiary] uppercase tracking-wider mb-3`

캔버스 프리뷰:
- `previewRef` (`useRef<HTMLDivElement>`)로 프리뷰 영역 크기 감지
- `ResizeObserver`로 `availableW`, `availableH` 업데이트
- `calculatePreviewScale(canvasW, canvasH, availableW, availableH)` → CSS `transform: scale(scale)`
- `transform-origin: center center`
- 현재 mode에 맞는 캔버스 컴포넌트를 프리뷰로 렌더 (scale 적용)

숨겨진 export DOM (프리뷰와 별도):
- `<ThumbnailCanvas state={state} hidden />` — 항상 DOM에 상주
- `<DetailCanvas state={state} hidden />` — 항상 DOM에 상주
- `thumbnailRef`, `detailRef`로 각 캔버스 참조

모드 전환 fade:
- `opacity` state (`0` | `1`)
- 모드 변경 시: opacity → 0 → `setTimeout(150ms)` → 모드 변경 → opacity → 1
- 프리뷰 컨테이너에 `transition-opacity duration-150 ease`

다운로드 버튼:
- `disabled`: `state.mobileImage === null && state.desktopImage === null`
- `canvasRef`: 현재 mode에 맞는 ref (`mode === 'thumbnail' ? thumbnailRef : detailRef`)

## Acceptance Criteria

```bash
npm run build  # 컴파일 에러 없음
npm run lint   # lint 에러 없음
npm test       # 모든 테스트 통과
```

수동 확인 (브라우저, 최소 너비 1024px):
- 전체 사용자 플로우 (이미지 업로드 → 텍스트 입력 → 배경 선택 → 다운로드) 완주
- 모드 전환 시 캔버스 fade 동작
- 창 너비를 1024px / 1920px으로 조정해도 캔버스 프리뷰가 잘리거나 지나치게 작지 않음
- UI_GUIDE.md 안티패턴 없음: `backdrop-filter`, gradient-text, glow shadow, 보라/인디고 색상

## 검증 절차

1. 위 AC 커맨드를 순서대로 실행한다.
2. 아키텍처 체크리스트:
   - `EditorState`가 단일 `useState`로 관리되는가? 여러 개의 state로 쪼개지 않았는가?
   - 숨겨진 export DOM (`hidden` prop 캔버스 두 개)이 항상 DOM에 상주하는가?
   - `DownloadButton`의 `canvasRef`가 현재 mode에 맞는 hidden DOM을 가리키는가?
   - 설정 패널에 `overflow-y: auto`가 적용되어 내용이 길어져도 스크롤되는가?
3. `phases/0-mvp/index.json`의 step 6 업데이트:
   - 성공 → `"status": "completed"`, `"summary": "ModeToggle·TextInput·BackgroundPicker 구현, page.tsx 2-컬럼 에디터 레이아웃 조립, 전체 사용자 플로우 완주 확인"`
   - 3회 재시도 후 실패 → `"status": "error"`, `"error_message": "구체적 에러"`

## 금지사항

- `EditorState`를 여러 개의 `useState`로 쪼개지 마라. 이유: ADR-005. 단일 상태 객체여야 일괄 업데이트 시 리렌더 횟수를 최소화할 수 있다.
- 모드 전환 시 숨겨진 export DOM을 unmount/remount하지 마라. 이유: `hidden` prop이 있는 캔버스 두 개가 항상 DOM에 상주해야 html2canvas가 언제든 즉시 캡처할 수 있다.
- 프리뷰 scale 계산에 `window.innerWidth`를 직접 사용하지 마라. 이유: 패널 너비를 제외한 실제 가용 영역을 측정해야 한다. `ResizeObserver`로 프리뷰 컨테이너의 실제 크기를 측정한다.
- `display: none`으로 캔버스를 숨기지 마라. 이유: step3 금지사항과 동일. `visibility: hidden + position: absolute`만 사용한다.
- 텍스트 입력에서 `onChange`에 줄바꿈 sanitize 없이 그대로 EditorState에 저장하지 마라. 이유: 줄바꿈이 캔버스 텍스트 레이아웃을 깨뜨린다.
