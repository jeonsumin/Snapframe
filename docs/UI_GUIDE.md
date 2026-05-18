# UI 가이드

> 색상 토큰, 타이포그래피, 목업 치수, 캔버스 레이아웃 수치는 **[DESIGN.md](./DESIGN.md)** 가 단일 진실 원천이다.  
> 이 문서는 컴포넌트 동작·인터랙션·상태 처리에 집중한다.

---

## 디자인 원칙
1. **도구처럼 보여야 한다.** 마케팅 페이지가 아니라 매일 쓰는 에디터.
2. **캔버스가 주인공이다.** 설정 패널은 조용히, 캔버스 프리뷰가 시선을 끌어야 한다.
3. **일관성이 목적이다.** 썸네일과 상세 이미지가 같은 시각 언어로 말해야 한다.

## AI 슬롭 안티패턴 — 하지 마라
| 금지 | 이유 |
|------|------|
| `backdrop-filter: blur()` | glass morphism = AI 템플릿 1번 징후 |
| gradient-text | AI SaaS 랜딩 1번 특징 |
| box-shadow 글로우 애니메이션 | 네온 글로우 = AI 슬롭 |
| 보라/인디고 브랜드 색상 | "AI = 보라색" 클리셰 |
| 모든 카드에 `rounded-2xl` | 균일한 둥근 모서리 = 템플릿 느낌 |
| `blur-3xl` 원형 gradient orb | 모든 AI 랜딩 페이지의 공통 장식 |

---

## 앱 레이아웃

```
┌─────────────────────────────────────────────────────────────────┐
│  [앱 제목]                                           h-12       │  ← 헤더
├──────────────────┬──────────────────────────────────────────────┤
│                  │                                              │
│  설정 패널       │  캔버스 프리뷰 (배경: --canvas-preview-bg)   │
│  w-72 고정       │  flex-1                                      │
│                  │                                              │
│  ① 모드 토글     │       [목업 렌더 영역]                       │
│  ② 이미지 업로드 │       transform: scale()로 화면 맞춤         │
│  ③ 텍스트 입력   │       transform-origin: center center        │
│  ④ 배경 선택     │                                              │
│                  ├──────────────────────────────────────────────┤
│                  │  [다운로드 버튼]                   h-14      │
└──────────────────┴──────────────────────────────────────────────┘
```

- 전체 높이: `100vh`, 스크롤 없음
- 설정 패널: `overflow-y-auto` (내부만 스크롤)
- 최소 지원 너비: `1024px` (반응형 대응 불필요)
- 헤더 border-bottom: `border-b border-[--border-default]`

---

## 컴포넌트 명세

### ① 모드 토글 (`ModeToggle`)

2-segment pill. 썸네일 ↔ 상세 전환.

```
외부 컨테이너: rounded-lg bg-[--bg-card] p-1 flex
선택된 세그먼트: rounded-md bg-[--bg-hover] text-[--text-primary] text-sm font-medium px-3 py-1.5
미선택 세그먼트: text-[--text-tertiary] text-sm px-3 py-1.5 hover:text-[--text-secondary]
전환 transition: background-color 100ms ease, color 100ms ease
```

- 전환 시 캔버스 프리뷰 fade out → 레이아웃 전환 → fade in (각 150ms)
- 키보드: 포커스 후 `←` / `→` 로 세그먼트 전환 (role="tablist")

---

### ② 업로드 드롭존 (`ImageUploader`)

**모바일용 드롭존**과 **데스크탑용 드롭존** 각각 독립적으로 존재.

#### 상태별 외형

| 상태 | border | bg | 내부 |
|------|--------|----|------|
| 기본 (비어 있음) | `border-dashed border-[--border-strong]` | `bg-[--bg-panel]` | 업로드 아이콘 + 레이블 텍스트 |
| 드래그오버 | `border-solid border-[--text-disabled]` | `bg-[--bg-card]` | 동일 (하이라이트만) |
| 이미지 있음 | `border-solid border-[--border-default]` | `bg-[--bg-panel]` | 썸네일 + 삭제 버튼 |
| 에러 직후 | `border-solid border-[--semantic-error]/40` | `bg-[--bg-panel]` | 에러 메시지 노출 |
| 로딩 중 | `border-dashed border-[--border-strong]` | `bg-[--bg-panel]` | pulse 스켈레톤 |

#### 이미지 있는 상태 세부
```
썸네일 이미지: w-full h-20 object-cover rounded-sm
삭제 버튼 (우상단): absolute top-1.5 right-1.5
  → w-5 h-5 rounded-full bg-[--bg-card] text-[--text-tertiary]
  → hover:text-[--text-primary] hover:bg-[--bg-hover]
비율 경고 배지 (우하단): absolute bottom-1.5 right-1.5
  → rounded-sm bg-[--semantic-warn-bg] text-[--semantic-warn-fg] text-[10px] px-1 py-0.5
  → tooltip on hover: "아이폰 권장 비율 9:19.5 / 아이맥 권장 비율 16:10"
```

#### 드래그 이벤트 처리 주의사항
```
dragEnter → 하이라이트 ON
dragLeave → 하이라이트 OFF  ← 자식 요소로 이동 시 오발화 주의
dragOver  → preventDefault() 필수 (없으면 drop 이벤트 발생 안 함)
drop      → 하이라이트 OFF + 파일 처리
```
`dragLeave` 오발화 방지: `relatedTarget`이 드롭존 내부인지 확인 후 처리하거나, `dragenter/dragleave` 카운터 방식 사용.

---

### ③ 텍스트 입력 (`TextInput`)

**프로젝트명 필드**
```
input: rounded-md bg-[--bg-card] border border-[--border-default]
       focus:border-[--border-focus] px-3 py-2 text-sm text-[--text-primary]
       outline-none w-full transition-colors duration-100
placeholder: text-[--text-disabled]
maxLength: 40
```
글자 수 카운터: 입력창 우하단 절대 위치
```
{현재값.length}/40
text-[10px] text-[--text-disabled]
25자 이상: text-[--text-tertiary]
38자 이상: text-[--semantic-error]
```

**설명 필드**
```
textarea: 위 input과 동일 스타일 + resize-none + rows={2}
maxLength: 80
글자 수 카운터: 동일 패턴, 상한 80
```

---

### ④ 배경 선택 (`BackgroundPicker`)

3개 프리셋을 가로 나열.

```
컨테이너: flex gap-2
각 프리셋 버튼:
  크기: w-14 h-9 rounded-sm
  미선택: border border-[--border-default]
  선택됨: ring-1 ring-white ring-offset-1 ring-offset-[--bg-panel]
  hover: border-[--border-strong]
```

| 프리셋 | 미리보기 스타일 |
|--------|----------------|
| `dark-flat` | `bg-[#0f0f0f]` 단색 |
| `dark-noise` | CSS noise 시뮬레이션 (실제 프리셋과 동일 SVG 배경) |
| `dark-grid` | CSS grid 시뮬레이션 (실제 프리셋과 동일 SVG 배경) |

---

### ⑤ 다운로드 버튼 (`DownloadButton`)

```
활성: rounded-md bg-white text-black text-sm font-medium
      hover:bg-[#e5e5e5] px-5 py-2
      transition-colors duration-100

비활성: rounded-md bg-[--bg-card] text-[--text-disabled]
        border border-[--border-default]
        cursor-not-allowed px-5 py-2 text-sm
        (opacity 사용 금지 — 색상 자체를 바꿀 것)

처리 중: 활성 스타일 유지 + disabled 속성 + 텍스트 "저장 중..."
```

**비활성 조건**: `mobileImage === null && desktopImage === null`  
**처리 중 → 완료 후**: 텍스트 "PNG 저장" 복원 (별도 성공 토스트 없음)

---

## 캔버스 프리뷰 영역

- 배경: `--canvas-preview-bg` (#050505) — 설정 패널보다 한 단계 더 어둡게
- 캔버스 중앙 정렬: `flex items-center justify-center`
- 목업 shadow: `filter: drop-shadow(0 24px 60px rgba(0,0,0,0.8))`
- 스케일 계산: `scale = Math.min(availableW / canvasW, availableH / canvasH) * 0.92` (여백 8%)
- 모드 전환 페이드: `opacity` transition 150ms ease

---

## 상태별 UI

### 빈 상태 (이미지 미업로드)
캔버스에서 목업 프레임은 `opacity-20`으로 표시, 스크린 영역은 `#1a1a1a`.  
안내 텍스트 없음 — 드롭존의 시각적 유도로 충분.

### 이미지 로딩 중 (FileReader)
드롭존 내부 썸네일 자리:
```
w-full h-20 rounded-sm bg-[--bg-subtle] animate-pulse
```
`animate-pulse`는 이 곳에서만 허용. 처리 완료(수백 ms) 후 즉시 실제 썸네일로 교체.

### 에러 상태
드롭존 하단 인라인 (`토스트·모달 금지`):
```
text-[--semantic-error] text-xs mt-1.5
```
| 에러 | 메시지 |
|------|--------|
| `unsupported_type` | JPG, PNG, WebP만 지원합니다 |
| `file_too_large` | 20MB 이하 파일만 업로드할 수 있습니다 |
| `canvas_capture_failed` | 이미지 생성 실패. 새로고침 후 다시 시도해 주세요 |

에러는 다음 파일 선택 또는 드롭 시 자동으로 초기화.  
`canvas_capture_failed`는 드롭존이 아닌 다운로드 버튼 하단에 표시.

### 비율 경고 배지
에러가 아니라 안내. 사용자가 무시하고 진행 가능.  
배지는 드롭존 썸네일 우하단 `absolute`. 색상은 `--semantic-warn-bg/fg`.

---

## 텍스트 오버플로우 처리

### 설정 패널 입력
- 프로젝트명: `maxLength={40}` + 글자 수 카운터
- 설명: `maxLength={80}` + 글자 수 카운터

### 캔버스 내 텍스트 (출력 이미지)
- 프로젝트명: 캔버스 너비 60% 초과 시 `overflow: hidden; text-overflow: ellipsis` (CSS), 또는 html2canvas 캡처 직전 길이 체크 후 말줄임 처리
- 설명: `-webkit-line-clamp: 2` — 3번째 줄 이후 미표시
- **줄바꿈 금지**: `EditorState`에 저장 전 `value.replace(/\n/g, ' ')` sanitize
- 한글 포함 시 줄 나눔 단위: `word-break: keep-all` (음절 중간 줄바꿈 방지)

---

## 애니메이션

| 허용 | 속성 | 값 |
|------|------|----|
| 모드 전환 캔버스 fade | `opacity` | 0 → 1, 150ms ease |
| 드롭존 border 변화 | `border-color` | 100ms ease |
| 버튼 배경색 변화 | `background-color`, `color` | 100ms ease |
| FileReader 로딩 | `animate-pulse` (Tailwind) | 드롭존 썸네일 자리만 |

그 외 모든 애니메이션 금지. 특히:
- `transition: all` 금지 (레이아웃 시프트 유발 가능)
- `keyframes` 금지 (bounce, spin 등)

---

## 아이콘
- Lucide React, `strokeWidth={1.5}`
- 아이콘 컨테이너(배경 박스) 사용 금지
- 크기: `w-4 h-4` (인라인), `w-5 h-5` (단독 요소)
- 색상: 텍스트 색상과 통일 (`currentColor`)
