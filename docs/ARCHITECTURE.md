# 아키텍처

## 디렉토리 구조
```
src/
├── app/
│   ├── page.tsx                  # 메인 에디터 페이지
│   └── layout.tsx
├── components/
│   ├── editor/
│   │   ├── ImageUploader.tsx     # 드래그&드롭 업로드 UI
│   │   ├── ModeToggle.tsx        # 썸네일 / 상세 모드 전환
│   │   ├── TextInput.tsx         # 프로젝트명·설명 입력
│   │   └── BackgroundPicker.tsx  # 배경 프리셋 선택
│   ├── canvas/
│   │   ├── ThumbnailCanvas.tsx   # 썸네일 레이아웃 (1200×750)
│   │   ├── DetailCanvas.tsx      # 상세 레이아웃 (1600×900)
│   │   ├── IphoneMockup.tsx      # 아이폰 SVG 목업 + 이미지 마스킹
│   │   └── ImacMockup.tsx        # 아이맥 SVG 목업 + 이미지 마스킹
│   └── ui/
│       └── DownloadButton.tsx    # html2canvas 트리거 + PNG 저장
├── hooks/
│   ├── useImageUpload.ts         # FileReader → dataURL 변환
│   └── useHtml2Canvas.ts         # html2canvas 래퍼, 해상도 옵션
├── types/
│   └── editor.ts                 # EditorState, ImageMode, BackgroundPreset
└── lib/
    └── canvas.ts                 # 스케일 계산, 픽셀 보정 유틸
```

## 렌더링 패턴
- 에디터 전체: Client Component (`"use client"`)
- 서버 컴포넌트는 `layout.tsx`에서 메타데이터 제공 역할만
- API 라우트 없음 — 이미지 처리는 100% 브라우저

## Next.js 설정 (`next.config.ts` / `layout.tsx`)

```ts
// app/layout.tsx — 폰트 사전 로드
import { Inter } from 'next/font/google'
import { Noto_Sans_KR } from 'next/font/google'

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '700'],
  display: 'swap',
  preload: true,
})

const notoSansKR = Noto_Sans_KR({
  subsets: ['latin'],
  weight: ['400', '700'],
  display: 'swap',
  preload: false,   // 한글 폰트는 크기가 크므로 preload 제외
})
```

```ts
// next.config.ts
const nextConfig = {
  // 이미지 최적화 불필요 (모두 dataURL로 처리)
  images: { unoptimized: true },
}
```

## 데이터 흐름
```
이미지 업로드 (FileReader)
  → useImageUpload (dataURL)
  → EditorState (useState)
  → ThumbnailCanvas | DetailCanvas (DOM 렌더)
  → useHtml2Canvas (html2canvas)
  → PNG Blob → 다운로드
```

## TypeScript 타입 정의 (`types/editor.ts`)

```ts
export type ImageMode        = 'thumbnail' | 'detail'
export type BackgroundPreset = 'dark-flat' | 'dark-noise' | 'dark-grid'
export type DeviceTarget     = 'iphone' | 'imac'

export interface UploadedImage {
  dataUrl: string
  naturalWidth: number
  naturalHeight: number
  aspectWarning: boolean   // 목업 기대 비율과 20% 이상 차이
}

export interface EditorState {
  mode:          ImageMode
  mobileImage:   UploadedImage | null
  desktopImage:  UploadedImage | null
  projectName:   string
  projectDesc:   string
  background:    BackgroundPreset
}

export type ValidationError = 'unsupported_type' | 'file_too_large' | 'canvas_capture_failed'

export interface ValidationResult {
  ok:    true
} | {
  ok:    false
  error: ValidationError
}
```

## 컴포넌트 Props 인터페이스

```ts
// editor/ImageUploader.tsx
interface ImageUploaderProps {
  target:   DeviceTarget          // 'iphone' | 'imac'
  image:    UploadedImage | null
  onUpload: (img: UploadedImage) => void
  onRemove: () => void
}

// canvas/IphoneMockup.tsx
interface IphoneMockupProps {
  dataUrl:  string | null         // null이면 placeholder 렌더
  opacity?: number                // 기본값 1, placeholder 시 0.3
}

// canvas/ImacMockup.tsx  (동일 패턴)
interface ImacMockupProps {
  dataUrl:  string | null
  opacity?: number
}

// canvas/ThumbnailCanvas.tsx
interface ThumbnailCanvasProps {
  state:    EditorState
  hidden?:  boolean               // true: export용 숨겨진 DOM
}

// canvas/DetailCanvas.tsx  (동일 패턴)
interface DetailCanvasProps {
  state:    EditorState
  hidden?:  boolean
}

// ui/DownloadButton.tsx
interface DownloadButtonProps {
  canvasRef:   React.RefObject<HTMLDivElement>
  mode:        ImageMode
  projectName: string
  disabled:    boolean
}
```

## `DESIGN_TOKENS` 구조 (`lib/canvas.ts`)

두 캔버스 컴포넌트가 이 토큰만 바라본다. 여기서 수정하면 썸네일·상세 양쪽에 반영된다.

```ts
export const DESIGN_TOKENS = {
  canvas: {
    thumbnail: { w: 1200, h: 750 },
    detail:    { w: 1600, h: 900 },
    exportScale: 2,
  },
  padding: {
    outer: 80,          // 캔버스 좌우 여백 (px)
    textGap: 16,        // 프로젝트명 ↔ 설명 사이 간격
  },
  text: {
    nameRatio: 0.035,   // 프로젝트명 크기 = 캔버스 너비 × 0.035
    descRatio: 0.016,   // 설명 크기    = 캔버스 너비 × 0.016
    color:     '#ffffff',
    fontFamily: 'Inter, "Noto Sans KR", ui-sans-serif',
    nameWeight: 700,
    descWeight: 400,
    lineHeight: 1.3,
    letterSpacing: '-0.02em',
    maxNameLines: 1,
    maxDescLines: 2,
  },
  mockup: {
    iphone: {
      viewBox:  '0 0 290 628',
      screenX:  8, screenY: 8, screenW: 274, screenH: 574, screenRx: 42,
      // 썸네일 내 높이
      thumbnailH: 580,
      // 상세 내 높이
      detailH: 580,
    },
    imac: {
      viewBox:  '0 0 860 640',
      screenX:  20, screenY: 18, screenW: 820, screenH: 464,
      thumbnailH: 350,
      detailH: 518,
    },
  },
  placeholder: {
    screenFill: '#1a1a1a',
    opacity:    0.3,
  },
  background: {
    'dark-flat':  { color: '#0f0f0f' },
    'dark-noise': { color: '#0f0f0f', overlay: 'noise' },
    'dark-grid':  { color: '#0f0f0f', overlay: 'grid' },
  },
} as const
```

## 상태 관리
- 단일 `useState<EditorState>` — Zustand·Redux 불필요
- 파생 상태(어떤 목업을 보여줄지)는 컴포넌트 내 `useMemo`
- `UploadedImage`는 `useImageUpload`에서 생성, raw dataUrl을 직접 EditorState에 넣지 않음

## 캔버스 사이즈 전략
| 모드 | 논리 크기 | html2canvas scale |
|------|-----------|-------------------|
| 썸네일 | 1200×750 | 2× (2400×1500 export) |
| 상세 | 1600×900 | 2× (3200×1800 export) |

- 프리뷰는 CSS `transform: scale()` 로 화면에 맞게 축소, 실제 DOM은 원본 크기 유지
- html2canvas는 숨겨진 원본 DOM을 캡처하여 고해상도 PNG 생성

## 목업 이미지 마스킹
- 아이폰·아이맥 목업은 SVG로 관리
- `<clipPath>`로 스크린 영역 정의
- `<image>` 태그에 dataURL을 href로 주입 → SVG 내부 렌더
- html2canvas가 SVG 전체를 캔버스로 변환

## 일관성 보장 메커니즘
- `lib/canvas.ts`의 `DESIGN_TOKENS` 객체를 ThumbnailCanvas·DetailCanvas 모두 import
- 배경색, 패딩 비율, 텍스트 크기 비율을 토큰으로 통일
- 두 캔버스는 동일한 `BackgroundLayer`, `TextOverlay` 서브컴포넌트 공유

## 엣지 케이스 처리

### 이미지 검증 (`useImageUpload.ts`)
```ts
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_FILE_SIZE = 20 * 1024 * 1024  // 20MB

function validateFile(file: File): ValidationResult {
  if (!ALLOWED_TYPES.includes(file.type)) return { ok: false, error: 'unsupported_type' }
  if (file.size > MAX_FILE_SIZE)          return { ok: false, error: 'file_too_large' }
  return { ok: true }
}
```
- HEIC 감지: `file.type === 'image/heic'` or `file.name.endsWith('.heic')` → `unsupported_type` 처리
- FileReader 호출은 검증 통과 후에만 실행

### 목업 비율 불일치 경고
```ts
// lib/canvas.ts
const MOCKUP_RATIOS = {
  iphone: 9 / 19.5,   // portrait
  imac:   16 / 10,    // landscape
}

function getAspectWarning(img: HTMLImageElement, target: 'iphone' | 'imac'): boolean {
  const actual = img.naturalWidth / img.naturalHeight
  const expected = MOCKUP_RATIOS[target]
  return Math.abs(actual - expected) / expected > 0.2  // 20% 이상 차이
}
```
- 경고는 EditorState에 `mobileAspectWarning: boolean`으로 저장, UI에만 표시
- 캔버스 렌더는 경고 무관하게 object-fit: cover (중앙 크롭)로 항상 실행

### 이미지 fit 전략 (SVG `<image>` preserveAspectRatio)
| 상황 | 속성값 | 결과 |
|------|--------|------|
| 기본 (비율 유사) | `xMidYMid meet` | contain — 여백 발생 가능 |
| 비율 차이 큼 | `xMidYMid slice` | cover — 중앙 크롭 |
- 두 모드 모두 `xMidYMid slice` 고정 권장: 목업 스크린이 항상 꽉 채워져야 자연스러움

### html2canvas 안전 실행 (`useHtml2Canvas.ts`)
```ts
async function captureCanvas(el: HTMLElement): Promise<string> {
  // 1. 웹폰트 로딩 대기
  await document.fonts.ready

  // 2. 이미지 로드 완료 대기
  const images = el.querySelectorAll('image')  // SVG <image>
  await Promise.all([...images].map(img =>
    img.complete ? Promise.resolve() : new Promise(r => img.addEventListener('load', r))
  ))

  // 3. 캡처
  try {
    const canvas = await html2canvas(el, { scale: 2, useCORS: false, logging: false })
    return canvas.toDataURL('image/png')
  } catch (err) {
    throw new Error('canvas_capture_failed')
  }
}
```

### 브라우저 캔버스 크기 제한
| 브라우저 | 최대 캔버스 픽셀 |
|----------|-----------------|
| Chrome | 268,435,456 px² (~16,384×16,384) |
| Firefox | 동일 |
| iOS Safari | **16,777,216 px² (4,096×4,096)** ← 가장 제한적 |

- scale:2 적용 시 상세 모드 export: 3200×1800 = 5,760,000 px² — iOS 한도 내
- scale:3 사용 금지 (상세 모드 4800×2700 = 12,960,000 px² — 한도 초과 위험)

### iOS Safari 다운로드 처리
```ts
function downloadPng(dataUrl: string, filename: string) {
  const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent)
  if (isIos) {
    // iOS Safari는 <a download> 미지원 → 새 탭 오픈
    window.open(dataUrl, '_blank')
    return
  }
  const a = document.createElement('a')
  a.href = dataUrl
  a.download = filename
  a.click()
}
```

### 부분 업로드 상태의 DetailCanvas 렌더
```ts
// DetailCanvas에서 이미지 없는 목업 처리
// mobileImage가 null이면 IphoneMockup에 placeholder color 주입
<IphoneMockup
  screenContent={mobileImage ?? PLACEHOLDER_DARK}  // '#1a1a1a'
  opacity={mobileImage ? 1 : 0.3}
/>
```
- 두 이미지 모두 없으면 캔버스 자체를 빈 상태로 표시 (다운로드 버튼 disabled)

### 동시 다운로드 방지
```ts
const [isCapturing, setIsCapturing] = useState(false)

async function handleDownload() {
  if (isCapturing) return  // 중복 실행 차단
  setIsCapturing(true)
  try { await captureAndDownload() }
  finally { setIsCapturing(false) }
}
```
