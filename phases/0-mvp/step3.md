# Step 3: canvas-layouts

## 읽어야 할 파일

먼저 아래 파일들을 읽고 프로젝트의 아키텍처와 설계 의도를 파악하라:

- `/docs/DESIGN.md` — § 5 캔버스 컴포지션 (Thumbnail·Detail 각 좌표·ASCII 다이어그램), § 6 배경 프리셋 구현 코드
- `/docs/ARCHITECTURE.md` — 일관성 보장 메커니즘, 캔버스 사이즈 전략, 숨겨진 DOM 패턴
- `/docs/ADR.md` — ADR-003 (컴포넌트 분리), ADR-004 (CSS scale vs export DOM)
- `src/types/editor.ts` — `EditorState`, `BackgroundPreset`
- `src/lib/canvas.ts` — `DESIGN_TOKENS` (canvas, padding, text, mockup, background 전체)
- `src/components/canvas/IphoneMockup.tsx` — 이전 step 결과
- `src/components/canvas/ImacMockup.tsx` — 이전 step 결과

## 작업

### `src/components/canvas/BackgroundLayer.tsx`

Props:
```ts
interface BackgroundLayerProps {
  preset: BackgroundPreset
  width:  number
  height: number
}
```

- `dark-flat`: `background-color: var(--canvas-bg-flat)`, 오버레이 없음
- `dark-noise`: flat 위에 DESIGN.md § 6의 `feTurbulence` SVG를 `data:image/svg+xml,${encodeURIComponent(...)}` 형태로 `background-image`에 적용
- `dark-grid`: flat 위에 DESIGN.md § 6의 dot grid SVG 동일 방식 적용
- `position: absolute; top: 0; left: 0; width: 100%; height: 100%` — 부모 relative 컨테이너를 꽉 채움
- `data:image/svg+xml` URL을 사용할 것. `background-image: url('/noise.svg')` 같은 public 파일 경로 금지 (html2canvas CORS 이슈 유발)

### `src/components/canvas/TextOverlay.tsx`

Props:
```ts
interface TextOverlayProps {
  projectName: string
  projectDesc: string
  canvasWidth: number
  x:           number   // 좌측 여백 절대 px
  yCenter?:    boolean  // true면 수직 중앙 정렬
  yAbsolute?:  number   // yCenter=false일 때 절대 y좌표
}
```

- `projectName`이 비어 있으면 렌더 자체를 하지 않는다 (빈 공간 남기지 않음)
- 폰트 크기: `DESIGN_TOKENS.text.nameRatio * canvasWidth` px (프로젝트명), `descRatio * canvasWidth` px (설명)
- 스타일: `font-family: DESIGN_TOKENS.text.fontFamily`, `color: DESIGN_TOKENS.text.color`
- 프로젝트명: `overflow: hidden; white-space: nowrap; text-overflow: ellipsis; max-width: 60%`
- 설명: `display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden`
- `word-break: keep-all` (한글 음절 중간 줄바꿈 방지)
- 행간: `DESIGN_TOKENS.text.lineHeight`, 자간: `DESIGN_TOKENS.text.letterSpacing`

### `src/components/canvas/ThumbnailCanvas.tsx`

Props:
```ts
interface ThumbnailCanvasProps {
  state:   EditorState
  hidden?: boolean
}
```

- 외부 컨테이너: `position: relative; overflow: hidden; width: 1200px; height: 750px` (DESIGN_TOKENS 값)
- 레이어 순서 (z-index 낮은 순): `BackgroundLayer` → `TextOverlay` → 디바이스 목업
- 디바이스 선택: `state.mobileImage` 있으면 `IphoneMockup`, 없으면 `ImacMockup`
- `IphoneMockup` 위치: DESIGN.md § 5 Thumbnail 좌표 (`position: absolute`)
- `TextOverlay` 위치: DESIGN.md § 5 Thumbnail 측정값 (`x=80`, 수직 중앙)
- `hidden=true` 시: `style={{ visibility: 'hidden', position: 'absolute', pointerEvents: 'none' }}` + `tabIndex={-1}`

### `src/components/canvas/DetailCanvas.tsx`

Props: ThumbnailCanvasProps와 동일 구조

- 외부 컨테이너: `1600×900`
- 레이어 순서: `BackgroundLayer` → `ImacMockup` (z-index 1) → `IphoneMockup` (z-index 2, 앞에) → `TextOverlay`
- 위치 좌표: DESIGN.md § 5 Detail 측정값 (iMac x=280, y=110; iPhone x=80, y=110; 텍스트 y=730)
- 두 이미지 모두 null 시: 양쪽 목업 `opacity={DESIGN_TOKENS.placeholder.opacity}`
- `hidden=true` 동일 처리

## Acceptance Criteria

```bash
npm run build  # 컴파일 에러 없음
npm run lint   # lint 에러 없음
```

수동 확인 (브라우저):
- ThumbnailCanvas를 렌더하면 1200×750 캔버스가 보인다
- DetailCanvas를 렌더하면 1600×900 캔버스가 보인다
- BackgroundPreset을 `dark-noise`로 바꾸면 두 캔버스 모두 즉시 반영된다
- 40자 프로젝트명을 넣으면 말줄임(…)이 표시되고 레이아웃이 깨지지 않는다
- 설명 3줄 분량 텍스트를 넣으면 2줄까지만 보인다
- `hidden={true}` 시 캔버스가 화면에 보이지 않는다

## 검증 절차

1. 위 AC 커맨드를 실행한다.
2. 아키텍처 체크리스트:
   - `ThumbnailCanvas`와 `DetailCanvas`가 동일한 `BackgroundLayer`와 `TextOverlay`를 import하는가?
   - `BackgroundLayer`의 overlay가 `data:image/svg+xml` URL을 사용하는가? (public 경로 금지)
   - `hidden=true` 시 `visibility: hidden`이 적용되는가? (`display: none` 금지)
3. `phases/0-mvp/index.json`의 step 3 업데이트:
   - 성공 → `"status": "completed"`, `"summary": "BackgroundLayer(3프리셋)·TextOverlay·ThumbnailCanvas(1200×750)·DetailCanvas(1600×900) 구현, hidden prop 패턴 적용"`
   - 3회 재시도 후 실패 → `"status": "error"`, `"error_message": "구체적 에러"`

## 금지사항

- `ThumbnailCanvas`와 `DetailCanvas`에 같은 스타일 값을 복붙하지 마라. 이유: CRITICAL 규칙. 공유 서브컴포넌트와 DESIGN_TOKENS를 사용해야 일관성이 유지된다.
- `hidden=true` 시 `display: none`을 사용하지 마라. 이유: `display: none` 요소는 html2canvas가 캡처할 수 없다. `visibility: hidden + position: absolute`를 사용한다.
- `background-image: url('/noise.svg')` 같은 public 파일 경로를 사용하지 마라. 이유: ADR-001. html2canvas가 cross-origin 이미지를 canvas에 그리면 tainted canvas 에러가 발생한다. `data:image/svg+xml` URL만 사용한다.
- `BackgroundLayer`나 `TextOverlay`를 각 캔버스 컴포넌트 파일 안에 인라인으로 정의하지 마라. 이유: 별도 파일로 분리해야 두 캔버스가 같은 컴포넌트 인스턴스를 공유한다는 것이 코드로 보증된다.
