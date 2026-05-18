# 디자인 시스템

UI_GUIDE.md가 컴포넌트 동작·인터랙션을 다룬다면, 이 문서는 **시각 언어** — 색상, 타이포그래피, 간격, 목업 치수, 캔버스 레이아웃 — 의 단일 진실 원천이다. 구현 코드에서 디자인 값을 하드코딩하지 말고 여기서 먼저 확인한다.

---

## 1. 색상 시스템

### CSS 변수 정의 (`app/globals.css`)
```css
:root {
  --bg-page:      #0a0a0a;
  --bg-panel:     #111111;
  --bg-card:      #1a1a1a;
  --bg-subtle:    #262626;
  --bg-hover:     #2a2a2a;

  --border-default: #262626;
  --border-strong:  #404040;
  --border-focus:   #525252;

  --text-primary:   #ffffff;
  --text-secondary: #d4d4d4;
  --text-tertiary:  #a3a3a3;
  --text-disabled:  #525252;

  --semantic-error:   #ef4444;
  --semantic-warning: #f59e0b;
  --semantic-warn-bg: #78350f;
  --semantic-warn-fg: #fcd34d;

  --canvas-bg-flat:  #0f0f0f;
  --canvas-preview-bg: #050505;
}
```

### 사용 규칙
| 상황 | 사용 변수 |
|------|-----------|
| 페이지 배경 | `--bg-page` |
| 설정 패널 | `--bg-panel` |
| 카드, 드롭존, 세그먼트 내부 | `--bg-card` |
| 구분선, 기본 border | `--border-default` |
| 드래그오버, hover border | `--border-strong` |
| focus ring | `--border-focus` |
| 캔버스 프리뷰 배경 | `--canvas-preview-bg` |

### 캔버스 배경 프리셋 (출력 이미지에 적용되는 색상)
| 이름 | 베이스 색 | 오버레이 |
|------|-----------|----------|
| `dark-flat` | `#0f0f0f` | 없음 |
| `dark-noise` | `#0f0f0f` | SVG `feTurbulence` (아래 구현 참조) |
| `dark-grid` | `#0f0f0f` | SVG `pattern` 도트 (아래 구현 참조) |

---

## 2. 타이포그래피

### 폰트 패밀리
| 역할 | 패밀리 | 로드 방식 |
|------|--------|-----------|
| 기본 (라틴, 숫자) | Inter | `next/font/google`, `preload: true` |
| 한글 | Noto Sans KR | `next/font/google`, weight 400·700 |
| 캔버스 내 텍스트 | Inter + Noto Sans KR | 동일 폰트 인스턴스 재사용 |
| 시스템 fallback | `ui-sans-serif, system-ui, -apple-system` | — |

> html2canvas가 캔버스를 캡처할 때 DOM에 적용된 폰트를 그대로 사용하므로, 웹폰트 CSS가 `<head>`에 로드된 상태여야 한다.

### 앱 UI 타이포그래피 스케일
| 토큰 | 크기 | 굵기 | 행간 | 용도 |
|------|------|------|------|------|
| `text-xs` | 12px | 400/500 | 1.5 | 섹션 라벨, 카운터, 에러 메시지 |
| `text-sm` | 14px | 400/500 | 1.5 | 본문, 입력 값, 버튼 |
| `text-base` | 16px | 600 | 1.4 | — (현재 앱 내 미사용) |

> 앱 UI는 `text-xs`와 `text-sm` 두 단계만 사용한다. 계층이 그 이상으로 늘어나면 설계를 검토한다.

### 캔버스 내 텍스트 스케일 (출력 이미지 기준, 캔버스 너비 대비 비율)
| 요소 | 비율 | 썸네일(1200px) | 상세(1600px) |
|------|------|---------------|-------------|
| 프로젝트명 | 너비 × 0.035 | 42px | 56px |
| 설명 | 너비 × 0.016 | 19px | 26px |
| 행간 | 1.3× | — | — |
| 자간 | -0.02em | — | — |

> 비율 기반으로 크기를 계산해야 2× export (2400px, 3200px)에서도 텍스트 비율이 동일하게 유지된다.

---

## 3. 간격 시스템

4px 기본 단위. Tailwind 기본 스케일 그대로 사용한다.

| 토큰 | px | 주요 사용처 |
|------|----|-------------|
| `space-1` | 4px | 아이콘-텍스트 간격 |
| `space-2` | 8px | 인라인 요소 간격 |
| `space-3` | 12px | 카드 내부 작은 gap |
| `space-4` | 16px | 드롭존 내부 padding |
| `space-6` | 24px | 섹션 내부 padding (px-6) |
| `space-8` | 32px | 섹션 간 gap |
| `space-px-panel` | 16px | 설정 패널 좌우 padding (px-4) |
| `space-py-section` | 16px | 각 섹션 상하 padding (py-4) |

---

## 4. 목업 사양

### iPhone 15 Pro

**SVG viewBox**: `"0 0 290 628"`

```
 ┌──────────────────────────────────────┐
 │         ← 290px →                   │
 │  ┌────────────────────────────────┐  │  ← y=8 (screen top)
 │  │                                │  │
 │  │    [Dynamic Island]            │  │  ← y=18~44 (pill 영역)
 │  │                                │  │
 │  │                                │  │
 │  │         SCREEN                 │  │
 │  │        274×574                 │  │
 │  │                                │  │
 │  │         ────────               │  │  ← y=608 (home indicator)
 │  └────────────────────────────────┘  │  ← y=582 (screen bottom)
 └──────────────────────────────────────┘  ← y=628 (frame bottom)
```

| 요소 | SVG 속성 |
|------|----------|
| 기기 몸체 | `rect x=0 y=0 w=290 h=628 rx=48` |
| 스크린 clipPath | `rect x=8 y=8 w=274 h=574 rx=42` |
| Dynamic Island | `rect x=89 y=18 w=112 h=26 rx=13` |
| 전원 버튼 (우) | `rect x=286 y=170 w=7 h=80 rx=3.5` |
| 볼륨업 (좌) | `rect x=-3 y=130 w=6 h=40 rx=3` |
| 볼륨다운 (좌) | `rect x=-3 y=182 w=6 h=40 rx=3` |
| 무음 스위치 (좌) | `rect x=-3 y=92 w=6 h=28 rx=3` |
| 홈 인디케이터 | `rect x=115 y=606 w=60 h=5 rx=2.5 opacity=0.35` |

기기 몸체 색상: `#1c1c1e` (Natural Titanium)  
버튼 색상: `#2c2c2e`  
Dynamic Island: `#000000`

---

### iMac 24"

**SVG viewBox**: `"0 0 860 640"`

```
 ┌──────────────────────────────────────────────────────┐ ← y=0
 │                  ← 860px →                          │
 │   ┌──────────────────────────────────────────────┐  │ ← y=18 (screen)
 │   │                                              │  │
 │   │               SCREEN                        │  │
 │   │              820×464                        │  │
 │   │                                              │  │
 │   └──────────────────────────────────────────────┘  │ ← y=482
 │                  [ Apple Logo ]                      │ ← chin
 └──────────────────────────────────────────────────────┘ ← y=530
                         │                               
              ┌──────────┴──────────┐                    ← stand neck
              └─────────────────────┘ ← y=530~610
         ┌───────────────────────────────┐               ← base
         └───────────────────────────────┘ ← y=618~634
```

| 요소 | SVG 속성 |
|------|----------|
| 디스플레이 프레임 | `rect x=0 y=0 w=860 h=530 rx=16` |
| 스크린 clipPath | `rect x=20 y=18 w=820 h=464` (rx=0, 스크린 모서리 없음) |
| 턱(chin) 영역 | `rect x=0 y=482 w=860 h=48` (프레임 하단부) |
| Apple 로고 | `circle cx=430 cy=506 r=14` (단순화) |
| 스탠드 넥 | `rect x=390 y=530 w=80 h=70 rx=4` |
| 스탠드 베이스 | `ellipse cx=430 cy=618 rx=150 ry=16` |

디스플레이 프레임 색상: `#e8e8ed` (Silver) — 밝은 회색 (실제 iMac 색상)  
스크린 placeholder: `#1a1a1a`  
스탠드: `#d1d1d6`

> **주의**: iMac은 밝은 은색 프레임이다. 다크 배경 위에서 충분한 대비를 만들어 목업이 떠 보이게 한다. `drop-shadow(0 24px 48px rgba(0,0,0,0.7))`를 CSS filter로 적용한다.

---

## 5. 캔버스 컴포지션

### 썸네일 (1200×750) — 기본 레이아웃

좌측 텍스트 블록 + 우측 디바이스 목업. 세로 중앙 정렬.

```
┌────────────────────────────────────────────────────────────────┐ 750px
│  ← 80px →                                        ← 80px →    │
│                                                               │
│   Project Name                      ┌──────────────────────┐ │
│   (42px / Inter 700)                │                      │ │
│                                     │      [iPhone]        │ │
│   Description here                  │      or [iMac]       │ │
│   (19px / Inter 400)                │                      │ │
│                                     │      h=580px         │ │
│   두 요소 수직 중앙 정렬              └──────────────────────┘ │
│   (전체 블록 기준)                                             │
└────────────────────────────────────────────────────────────────┘ 1200px
```

**측정값 (픽셀)**
| 영역 | x | y | w | h |
|------|---|---|---|---|
| 텍스트 블록 (좌) | 80 | auto (중앙) | 420 | auto |
| 프로젝트명 | 80 | — | 420 | 42 |
| 설명 (프로젝트명 아래 +16px gap) | 80 | — | 420 | ~57 (3줄 max) |
| 디바이스 존 (우) | 600 | 0 | 520 | 750 |
| iPhone 목업 (디바이스 존 중앙) | — | — | 268 | 580 |
| iMac 목업 (디바이스 존 중앙) | — | — | 480 | 350 |

> 썸네일에서 iPhone과 iMac 중 하나만 표시. iPhone 우선 (`mobileImage` 있을 때).

---

### 상세 (1600×900) — 기본 레이아웃

iMac 우측 대형 + iPhone 좌측 전경 오버랩. 텍스트 좌하단.

```
┌──────────────────────────────────────────────────────────────────────┐ 900px
│  ← 80px →                                              ← 80px →    │
│                                                                     │
│           ┌─────────────────────────────────────────┐              │
│           │                                         │              │
│   ┌─────┐ │              [iMac]                     │              │
│   │     │ │              w=880, h=518               │              │
│   │     │ │              x=280, y=110               │              │
│   │ Ph  │ │                                         │              │
│   │ on  │ └─────────────────────────────────────────┘              │
│   │ e   │                                                           │
│   │     │   Project Name (56px)                                     │
│   │h=580│   Description  (26px)                                     │
│   │x=80 │                                                           │
│   └─────┘                                                           │
└──────────────────────────────────────────────────────────────────────┘ 1600px
```

**측정값 (픽셀)**
| 요소 | x | y | w | h | z-index |
|------|---|---|---|---|---------|
| iMac 목업 | 280 | 110 | 880 | 518 | 1 |
| iPhone 목업 | 80 | 110 | 268 | 580 | 2 (앞에) |
| 텍스트 블록 | 80 | 720 | 560 | auto | 1 |
| 프로젝트명 | 80 | 730 | — | 56 | — |
| 설명 | 80 | 800 | 560 | — | — |

> iPhone이 iMac을 가리는 레이어드 구조. iPhone x=80은 iMac x=280보다 앞에 있어 왼쪽에서 iMac 위로 살짝 튀어나온다. 두 목업 모두 없을 때: 텍스트만 중앙 표시.

---

## 6. 배경 프리셋 구현

### `dark-flat`
```css
background-color: var(--canvas-bg-flat); /* #0f0f0f */
```

### `dark-noise`
SVG `feTurbulence` 노이즈 필터를 background-image로 사용.
```tsx
// BackgroundLayer.tsx
const noiseSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200">
  <filter id="noise">
    <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch"/>
    <feColorMatrix type="saturate" values="0"/>
    <feBlend in="SourceGraphic" mode="multiply"/>
  </filter>
  <rect width="100%" height="100%" filter="url(#noise)" opacity="0.08"/>
</svg>`

const noiseDataUrl = `data:image/svg+xml,${encodeURIComponent(noiseSvg)}`

// 적용:
// background-color: #0f0f0f
// background-image: url(noiseDataUrl)
// background-repeat: repeat
```

### `dark-grid`
SVG `pattern`으로 1px 도트 그리드.
```tsx
const gridSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24">
  <circle cx="1" cy="1" r="1" fill="#333333"/>
</svg>`

// 적용:
// background-color: #0f0f0f
// background-image: url(gridDataUrl)
// background-repeat: repeat
// background-size: 24px 24px
```

> 세 프리셋 모두 html2canvas 캡처 시 배경이 정상 렌더되어야 한다.  
> `data:image/svg+xml` URL은 cross-origin 없이 캔버스에 드로잉 가능.

---

## 7. 익스포트 사양

| 항목 | 값 |
|------|----|
| 포맷 | PNG (무손실) |
| 썸네일 최종 크기 | 2400×1500 px (논리 1200×750 × scale 2) |
| 상세 최종 크기 | 3200×1800 px (논리 1600×900 × scale 2) |
| html2canvas scale | `2` (고정, scale:3 금지 — iOS 메모리 초과) |
| 색상 공간 | sRGB |
| 파일명 규칙 | `{projectName}-thumbnail.png` / `{projectName}-detail.png` |
| 파일명 sanitize | 공백→하이픈, 특수문자 제거, 소문자화 |

```ts
// lib/canvas.ts
function toFilename(projectName: string, mode: ImageMode): string {
  const slug = projectName
    .toLowerCase()
    .replace(/[^a-z0-9가-힣\s-]/g, '')
    .replace(/\s+/g, '-')
    .slice(0, 40) || 'untitled'
  return `${slug}-${mode}.png`
}
```
