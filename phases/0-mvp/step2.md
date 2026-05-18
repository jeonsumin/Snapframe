# Step 2: svg-mockup-components

## 읽어야 할 파일

먼저 아래 파일들을 읽고 프로젝트의 아키텍처와 설계 의도를 파악하라:

- `/docs/DESIGN.md` — § 4 목업 사양 전체 (iPhone·iMac SVG 좌표, viewBox, 요소별 속성값)
- `/docs/ADR.md` — ADR-002 (SVG 선택 이유), ADR-006 (preserveAspectRatio slice 고정)
- `/CLAUDE.md` — CRITICAL 규칙
- `src/types/editor.ts` — `DeviceTarget`, `UploadedImage` 타입
- `src/lib/canvas.ts` — `DESIGN_TOKENS.mockup.*`, `DESIGN_TOKENS.placeholder.*`

이전 step에서 만들어진 `DESIGN_TOKENS`를 꼼꼼히 읽고, 목업 좌표 값을 직접 참조한다.

## 작업

### `src/components/canvas/IphoneMockup.tsx`

Props 인터페이스:
```ts
interface IphoneMockupProps {
  dataUrl:  string | null  // null이면 placeholder 렌더
  opacity?: number         // 기본값 1, 없는 이미지 placeholder 시 0.3
}
```

구현 요건:
- SVG `viewBox`: `DESIGN_TOKENS.mockup.iphone.viewBox` 값을 읽어서 사용한다
- `<defs>` 안에 `<clipPath id="iphone-screen-clip">`: DESIGN.md § 4의 screen 좌표(`screenX`, `screenY`, `screenW`, `screenH`, `screenRx`)로 `<rect>` 정의
- `dataUrl` 있을 때: `<image>` 태그, `href={dataUrl}`, `preserveAspectRatio="xMidYMid slice"`, `clipPath="url(#iphone-screen-clip)"`, screen 영역과 동일한 x·y·width·height
- `dataUrl` 없을 때: screen 영역과 동일한 `<rect>`, `fill={DESIGN_TOKENS.placeholder.screenFill}`
- 기기 몸체: `<rect>` 하나로 단순화 (색상 `#1c1c1e`, 전체 viewBox 크기, rx=48)
- Dynamic Island: DESIGN.md § 4의 `<rect>` 속성 그대로 (`fill="#000000"`)
- 버튼 3개(전원·볼륨업·볼륨다운), 홈 인디케이터: DESIGN.md § 4 속성 그대로
- 래퍼 `<div>`: `style={{ filter: 'drop-shadow(0 24px 60px rgba(0,0,0,0.8))', opacity }}`

### `src/components/canvas/ImacMockup.tsx`

동일 패턴으로 구현:
- `viewBox`: `DESIGN_TOKENS.mockup.imac.viewBox`
- `<clipPath id="imac-screen-clip">`: DESIGN.md § 4의 iMac screen 좌표 (`screenRx`는 0 — 스크린 모서리 없음)
- 디스플레이 프레임 색상 `#e8e8ed` (Silver iMac)
- chin, 스탠드 넥, 베이스 ellipse: DESIGN.md § 4 속성 그대로

### 공통 주의사항

- `<clipPath>` id는 전역 고유해야 한다. 같은 페이지에 두 컴포넌트가 공존하므로 `iphone-screen-clip` / `imac-screen-clip` 으로 구분한다.
- `dataUrl`이 `null`일 때 `<image>` 태그를 렌더하지 않는다. 빈 `href=""`는 콘솔 에러를 유발한다.

## Acceptance Criteria

```bash
npm run build  # 컴파일 에러 없음
npm run lint   # lint 에러 없음
```

수동 확인 (브라우저):
- 임시 페이지에 `<IphoneMockup dataUrl={null} />`을 렌더하면 기기 프레임 + 어두운 스크린이 보인다
- 유효한 dataURL을 주입하면 스크린 영역에만 이미지가 표시된다 (clipPath 바깥 부분 없음)
- `opacity={0.3}` 시 목업 전체가 반투명하게 보인다
- `<ImacMockup>` 도 동일하게 동작한다

## 검증 절차

1. 위 AC 커맨드를 실행한다.
2. 아키텍처 체크리스트:
   - SVG 좌표 값이 `DESIGN_TOKENS`에서 가져오는가? (직접 숫자 리터럴 금지)
   - `preserveAspectRatio="xMidYMid slice"` 가 두 컴포넌트 모두 적용되어 있는가?
   - `<clipPath id>` 값이 두 컴포넌트에서 서로 다른가?
3. `phases/0-mvp/index.json`의 step 2 업데이트:
   - 성공 → `"status": "completed"`, `"summary": "IphoneMockup·ImacMockup SVG 컴포넌트 구현, clipPath 마스킹·placeholder·opacity 동작 확인"`
   - 3회 재시도 후 실패 → `"status": "error"`, `"error_message": "구체적 에러"`

## 금지사항

- SVG 좌표를 컴포넌트 안에 숫자 리터럴로 하드코딩하지 마라. 이유: DESIGN_TOKENS가 단일 진실 원천이다. 리터럴을 쓰면 DESIGN_TOKENS 수정 시 SVG가 자동으로 반영되지 않는다.
- `preserveAspectRatio` 값을 `xMidYMid meet`(contain)으로 바꾸지 마라. 이유: ADR-006. contain은 스크린 안에 검은 레터박스를 만든다.
- 두 컴포넌트의 `<clipPath id>`를 같은 문자열로 쓰지 마라. 이유: 같은 페이지에서 두 목업이 동시에 렌더될 때 id 충돌로 한쪽 clipPath가 무시된다.
- `dataUrl`이 null일 때 `<image href="" />`를 렌더하지 마라. 이유: 빈 href는 브라우저 콘솔에 에러를 유발하고 html2canvas가 네트워크 요청을 시도할 수 있다.
