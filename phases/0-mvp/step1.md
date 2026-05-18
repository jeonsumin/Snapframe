# Step 1: types-and-design-tokens

## 읽어야 할 파일

먼저 아래 파일들을 읽고 프로젝트의 아키텍처와 설계 의도를 파악하라:

- `/docs/ARCHITECTURE.md` — TypeScript 타입 정의 전체, DESIGN_TOKENS 구조 전체
- `/docs/DESIGN.md` — 색상, 타이포그래피, 간격, 목업 치수, 캔버스 컴포지션 수치
- `/docs/ADR.md` — ADR-001~010 결정 이유 (특히 ADR-009: 파일 크기·HEIC 정책)
- `/CLAUDE.md` — CRITICAL 규칙
- `src/types/editor.ts` — 현재 빈 파일 (이 step에서 채운다)
- `src/lib/canvas.ts` — 현재 빈 파일 (이 step에서 채운다)

## 작업

### 1. `src/types/editor.ts` — 타입 정의

ARCHITECTURE.md § TypeScript 타입 정의를 그대로 구현한다. 핵심 타입:

```ts
export type ImageMode        = 'thumbnail' | 'detail'
export type BackgroundPreset = 'dark-flat' | 'dark-noise' | 'dark-grid'
export type DeviceTarget     = 'iphone' | 'imac'

export interface UploadedImage {
  dataUrl: string
  naturalWidth: number
  naturalHeight: number
  aspectWarning: boolean
}

export interface EditorState {
  mode:         ImageMode
  mobileImage:  UploadedImage | null
  desktopImage: UploadedImage | null
  projectName:  string
  projectDesc:  string
  background:   BackgroundPreset
}

export type ValidationError = 'unsupported_type' | 'file_too_large' | 'canvas_capture_failed'

export type ValidationResult =
  | { ok: true }
  | { ok: false; error: ValidationError }
```

### 2. `src/lib/canvas.ts` — 테스트 우선 작성 (TDD)

**먼저 `src/lib/canvas.test.ts`를 작성하고, 테스트가 RED인 상태를 확인한 뒤 구현한다.**

#### 테스트 케이스 (`canvas.test.ts`)

`validateFile`:
- HEIC (`image/heic`) → `{ ok: false, error: 'unsupported_type' }`
- `.heic` 확장자 파일 → `{ ok: false, error: 'unsupported_type' }`
- 20MB + 1byte → `{ ok: false, error: 'file_too_large' }`
- 정확히 20MB → `{ ok: true }`
- `image/jpeg` 1KB → `{ ok: true }`

`getAspectWarning`:
- iphone target, 390×844 (9:19.5) → `false` (기대 비율 일치)
- iphone target, 1920×1080 (16:9 landscape) → `true` (편차 크게 초과)
- iphone target, 편차 정확히 19% → `false`
- iphone target, 편차 정확히 21% → `true`
- imac target, 1920×1200 (16:10) → `false`

`toFilename`:
- `('My Project', 'thumbnail')` → `'my-project-thumbnail.png'`
- `('한글 프로젝트', 'detail')` → `'한글-프로젝트-detail.png'` (한글 허용)
- `('Project!@#$', 'thumbnail')` → `'project-thumbnail.png'`
- `('', 'thumbnail')` → `'untitled-thumbnail.png'`
- 41자 이름 → slug가 40자 이내

#### 구현 (`canvas.ts`)

`DESIGN_TOKENS` const 객체: ARCHITECTURE.md § DESIGN_TOKENS 구조를 그대로 구현한다. 수치는 DESIGN.md에서 가져온다. 값을 임의로 변경하거나 추측하지 말고, 문서에 명시된 값만 사용한다.

순수 함수 4개를 구현한다 (DOM·React 의존성 없음):
- `validateFile(file: File): ValidationResult`
- `getAspectWarning(naturalWidth: number, naturalHeight: number, target: DeviceTarget): boolean`
- `toFilename(projectName: string, mode: ImageMode): string`
- `calculatePreviewScale(canvasW: number, canvasH: number, availableW: number, availableH: number): number`

## Acceptance Criteria

```bash
npm test -- src/lib/canvas.test.ts   # 모든 테스트 통과
npm run build                         # 컴파일 에러 없음
npm run lint                          # lint 에러 없음
```

## 검증 절차

1. 위 AC 커맨드를 순서대로 실행한다.
2. 아키텍처 체크리스트:
   - `DESIGN_TOKENS`의 `canvas.exportScale` 값이 `2`인가?
   - `DESIGN_TOKENS.mockup.iphone.viewBox`가 `"0 0 290 628"`인가? (DESIGN.md § 4 기준)
   - `ValidationResult`가 discriminated union (`{ ok: true } | { ok: false; error: ... }`)인가?
   - 순수 함수들이 DOM이나 React를 import하지 않는가?
3. `phases/0-mvp/index.json`의 step 1 업데이트:
   - 성공 → `"status": "completed"`, `"summary": "types/editor.ts 타입 정의 완료, lib/canvas.ts DESIGN_TOKENS·validateFile·getAspectWarning·toFilename·calculatePreviewScale 구현 및 테스트 통과"`
   - 3회 재시도 후 실패 → `"status": "error"`, `"error_message": "구체적 에러"`

## 금지사항

- 테스트 없이 구현 코드를 먼저 작성하지 마라. 이유: CRITICAL TDD 규칙. 테스트가 RED인 상태를 먼저 확인해야 구현의 올바름을 검증할 수 있다.
- `DESIGN_TOKENS` 수치를 문서와 다르게 작성하지 마라. 이유: 이 값들이 후속 step 모든 컴포넌트의 기준이 된다. 한 곳이 틀리면 모든 캔버스 레이아웃이 어긋난다.
- `canvas.ts`에 React나 DOM API를 import하지 마라. 이유: 이 파일은 순수 함수 모음이어야 한다. DOM 의존성이 생기면 Node 환경 테스트가 불가능해진다.
- `ValidationResult`를 단순 boolean으로 단순화하지 마라. 이유: 에러 코드(`error` 필드)가 없으면 UI에서 메시지를 분기할 수 없다.
