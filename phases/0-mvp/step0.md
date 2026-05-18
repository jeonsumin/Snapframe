# Step 0: project-init

## 읽어야 할 파일

먼저 아래 파일들을 읽고 프로젝트의 아키텍처와 설계 의도를 파악하라:

- `/docs/ARCHITECTURE.md` — 디렉토리 구조, Next.js 설정, 폰트 로드 방식
- `/docs/DESIGN.md` — CSS 변수 전체 목록 (§ 1 색상 시스템)
- `/CLAUDE.md` — 기술 스택, CRITICAL 규칙

## 작업

### 1. Next.js 프로젝트 생성
`npx create-next-app@latest` 로 생성할 때 옵션:
- TypeScript: Yes
- ESLint: Yes
- Tailwind CSS: Yes
- `src/` directory: Yes
- App Router: Yes
- import alias (`@/*`): Yes

### 2. 패키지 설치
```bash
npm install html2canvas lucide-react
```

### 3. 디렉토리 구조 생성
ARCHITECTURE.md의 구조를 그대로 만든다:
```
src/
├── app/
├── components/
│   ├── canvas/
│   ├── editor/
│   └── ui/
├── hooks/
├── lib/
└── types/
```
각 디렉토리에 `.gitkeep` 또는 빈 `index.ts`를 두어 git에서 추적되게 한다.

### 4. CSS 변수 정의
`src/app/globals.css` 에 DESIGN.md § 1의 CSS 변수 전체를 `:root` 블록으로 추가한다.
Tailwind의 `@tailwind` 지시어 아래에 작성한다.

### 5. 폰트 로드
`src/app/layout.tsx` 에 ARCHITECTURE.md의 Next.js 설정 코드를 그대로 적용한다:
- `Inter` — `weight: ['400', '700'], preload: true`
- `Noto_Sans_KR` — `weight: ['400', '700'], preload: false`
- 두 폰트 변수를 `<html>` 태그의 `className`에 주입한다

### 6. next.config.ts
```ts
images: { unoptimized: true }
```
이미지 최적화 불필요 — 모든 이미지는 dataURL로 처리한다.

### 7. 빈 파일 생성 (step1에서 채울 것)
- `src/types/editor.ts` — `export {}` 만 포함
- `src/lib/canvas.ts` — `export {}` 만 포함

## Acceptance Criteria

```bash
npm run dev    # 에러 없이 localhost:3000 서버 기동
npm run build  # 컴파일 에러 없음
npm run lint   # lint 에러 없음
```

## 검증 절차

1. 위 AC 커맨드를 순서대로 실행한다.
2. 아키텍처 체크리스트:
   - ARCHITECTURE.md의 디렉토리 구조(`src/components/canvas`, `src/components/editor`, `src/components/ui`, `src/hooks`, `src/lib`, `src/types`)가 모두 존재하는가?
   - `globals.css`에 `--bg-page`, `--text-primary`, `--semantic-error` 등 CSS 변수가 정의되어 있는가?
   - `layout.tsx`에서 Inter와 Noto_Sans_KR 폰트가 로드되는가?
3. 결과에 따라 `phases/0-mvp/index.json`의 step 0을 업데이트한다:
   - 성공 → `"status": "completed"`, `"summary": "Next.js 15 + TypeScript + Tailwind 프로젝트 생성, CSS 변수·폰트 설정 완료, 디렉토리 구조 생성"`
   - 3회 재시도 후 실패 → `"status": "error"`, `"error_message": "구체적 에러 내용"`

## 금지사항

- `create-next-app` 을 건너뛰고 직접 파일을 만들지 마라. 이유: Next.js 내부 설정(webpack, turbopack, tsconfig)이 누락될 수 있다.
- `src/lib/canvas.ts`와 `src/types/editor.ts`에 실제 코드를 작성하지 마라. 이유: step1에서 TDD 방식으로 작성한다. 미리 구현하면 테스트가 통과 상태로 시작되어 TDD 흐름이 깨진다.
- CSS 변수 값을 임의로 변경하지 마라. 이유: DESIGN.md가 단일 진실 원천이며, 변경 시 후속 step과 불일치가 발생한다.
