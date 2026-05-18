# Architecture Decision Records

## 철학
클라이언트 전용 처리, 서버 의존성 제로. 업로드된 이미지는 브라우저 밖으로 나가지 않는다. 작동하는 최소 구현을 선택한다.

---

### ADR-001: html2canvas 선택 (서버사이드 Puppeteer 대신)
**결정**: 이미지 생성을 html2canvas로 클라이언트에서 처리  
**이유**: 서버 인프라 불필요, 사용자 이미지가 서버에 업로드되지 않아 프라이버시 보장, Puppeteer 대비 배포 복잡도 제거  
**트레이드오프**: html2canvas는 복잡한 CSS 필터나 웹폰트 렌더링이 불완전할 수 있음. SVG 목업을 단순하게 유지하는 것으로 보완

---

### ADR-002: 목업을 SVG로 관리 (PNG 이미지 대신)
**결정**: 아이폰·아이맥 목업을 인라인 SVG로 구현  
**이유**: `<clipPath>`로 스크린 영역에 업로드 이미지를 정확히 마스킹 가능. html2canvas가 SVG를 직접 캡처하므로 별도 canvas 합성 로직 불필요. 해상도 무관하게 선명함  
**트레이드오프**: SVG 목업 제작 비용이 PNG 대비 높음. 복잡한 목업(반사광 등)은 SVG로 표현 한계

---

### ADR-003: 썸네일과 상세 이미지를 별도 컴포넌트로 분리
**결정**: `ThumbnailCanvas`와 `DetailCanvas`를 독립 컴포넌트로 분리  
**이유**: 두 레이아웃의 목업 배치 방식이 근본적으로 다름 (썸네일: 단일 디바이스, 상세: 멀티 디바이스). 하나의 컴포넌트에서 조건분기로 처리하면 복잡도 급증  
**트레이드오프**: 디자인 토큰을 `lib/canvas.ts`의 `DESIGN_TOKENS`로 반드시 공유해야 일관성 유지됨. 토큰 관리를 빠뜨리면 두 이미지의 스타일이 어긋남

---

### ADR-004: 프리뷰는 CSS scale, 익스포트는 원본 DOM 캡처
**결정**: 화면 프리뷰는 CSS `transform: scale()`로 축소, html2canvas는 숨겨진 원본 크기 DOM을 캡처  
**이유**: html2canvas를 직접 scale 옵션으로 키우면 폰트·SVG가 흐릿해지는 버그 발생. 원본 DOM 캡처 후 scale:2로 2배 해상도 PNG 생성이 가장 깔끔한 결과물을 냄  
**트레이드오프**: DOM에 숨겨진 원본 캔버스 요소(`visibility: hidden`, `position: absolute`)가 추가됨. 레이아웃에 영향 없도록 `pointer-events: none` 처리 필요

---

### ADR-005: 상태 관리에 단일 useState 사용 (전역 상태 라이브러리 배제)
**결정**: `EditorState`를 페이지 컴포넌트의 `useState` 하나로 관리  
**이유**: 상태가 단일 에디터 화면에만 존재하고 컴포넌트 트리 깊이가 얕음. Zustand·Jotai 도입은 이 규모에서 오버엔지니어링  
**트레이드오프**: 컴포넌트가 늘어나면 prop drilling 발생 가능. 그 시점에 Context API 도입을 검토

---

### ADR-006: SVG `preserveAspectRatio="xMidYMid slice"` 고정 (contain 대신 cover)
**결정**: 모든 목업 스크린 영역에서 업로드 이미지를 `xMidYMid slice`(cover)로 렌더  
**이유**: contain 방식은 이미지 비율이 맞지 않을 때 스크린 안에 검은 레터박스가 생겨 목업이 미완성처럼 보임. cover는 항상 스크린을 꽉 채워 완성된 느낌 유지  
**트레이드오프**: 이미지 가장자리가 잘릴 수 있음. 사용자에게 비율 경고 배지를 표시하여 의도적 크롭임을 인지시킴

---

### ADR-007: html2canvas 실행 전 `document.fonts.ready` 대기
**결정**: `captureCanvas()` 함수는 반드시 `await document.fonts.ready` 후 실행  
**이유**: 웹폰트(Inter, Noto Sans KR)가 로드되기 전에 캡처하면 캔버스 내 텍스트가 시스템 fallback 폰트로 렌더되어 결과물 품질이 저하됨  
**트레이드오프**: 첫 렌더 시 수십~수백 ms 지연. 폰트는 `<head>`에서 `preload`하여 지연 최소화

---

### ADR-008: iOS Safari 다운로드 — `window.open` fallback
**결정**: `navigator.userAgent`로 iOS 감지 후 `<a download>` 대신 `window.open(dataUrl, '_blank')` 사용  
**이유**: iOS Safari는 Blob URL의 `<a download>` 클릭을 무시함. `window.open`으로 새 탭에서 이미지를 열면 사용자가 길게 눌러 저장 가능  
**트레이드오프**: "저장" 행동이 OS 제스처 의존으로 바뀌어 UX 일관성이 낮아짐. iOS 사용자는 드물다는 전제 하에 감수 (이 앱은 데스크탑 타깃)

---

### ADR-009: 파일 크기 상한 20MB, HEIC 업로드 거부
**결정**: 허용 MIME: `image/jpeg`, `image/png`, `image/webp`. 최대 크기 20MB. HEIC/HEIF 거부  
**이유**:  
- 20MB: Retina 스크린샷 PNG 기준 대부분 5MB 이하. 20MB는 충분한 여유. 그 이상이면 FileReader → DataURL 변환이 메인 스레드를 수 초간 블로킹함  
- HEIC 거부: Chrome·Firefox는 HEIC를 `<img>`로 표시 못 함. 브라우저에서 decode 자체가 실패하므로 서버 변환 없이는 처리 불가  
**트레이드오프**: iOS 기본 카메라 사진은 HEIC. 포트폴리오 스크린샷은 보통 PNG/WebP이므로 실제 사용 충돌 낮음. 에러 메시지에 "설정 → 카메라 → 포맷 → 고호환성으로 전환" 안내 추가 불필요 (스크린샷이 대상이므로)

---

### ADR-010: 상세 모드 부분 업로드 — 없는 목업은 placeholder로 표시 (숨김 금지)
**결정**: 한쪽 이미지만 업로드된 경우 나머지 목업은 어두운 placeholder(opacity 0.3)로 표시  
**이유**: 목업을 완전히 숨기면 레이아웃이 한쪽으로 쏠려 캔버스 구도가 무너짐. placeholder를 두면 "여기에 이미지를 추가하세요"라는 맥락이 자연스럽게 전달됨  
**트레이드오프**: placeholder가 있는 채로 다운로드하면 미완성 이미지가 저장될 수 있음. 이를 막기 위해 다운로드 버튼은 최소 한 장 이상 업로드된 경우에만 활성화 (양쪽 모두 요구하지 않음)
