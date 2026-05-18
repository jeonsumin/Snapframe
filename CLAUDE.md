# CLAUDE.md

Behavioral guidelines to reduce common LLM coding mistakes. Merge with project-specific instructions as needed.

**Tradeoff:** These guidelines bias toward caution over speed. For trivial tasks, use judgment.

## 1. Think Before Coding

**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before implementing:
- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them - don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

## 2. Simplicity First

**Minimum code that solves the problem. Nothing speculative.**

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

## 3. Surgical Changes

**Touch only what you must. Clean up only your own mess.**

When editing existing code:
- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it - don't delete it.

When your changes create orphans:
- Remove imports/variables/functions that YOUR changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: Every changed line should trace directly to the user's request.

## 4. Goal-Driven Execution

**Define success criteria. Loop until verified.**

Transform tasks into verifiable goals:
- "Add validation" → "Write tests for invalid inputs, then make them pass"
- "Fix the bug" → "Write a test that reproduces it, then make it pass"
- "Refactor X" → "Ensure tests pass before and after"

For multi-step tasks, state a brief plan:
```
1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
```

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

---

**These guidelines are working if:** fewer unnecessary changes in diffs, fewer rewrites due to overcomplication, and clarifying questions come before implementation rather than after mistakes.

---

# 프로젝트: Snapframe

## 기술 스택

- Next.js 15 (App Router)
- TypeScript strict mode
- Tailwind CSS
- html2canvas (클라이언트 이미지 생성)
- Lucide React (아이콘)
- Vitest (테스트)

## CRITICAL 아키텍처 규칙

- **CRITICAL: 클라이언트 전용** — 모든 이미지 처리는 클라이언트 브라우저에서만 수행한다. API 라우트, 서버 컴포넌트, 외부 서버로 이미지를 전송하지 않는다.
- **CRITICAL: DESIGN_TOKENS 사용** — 디자인 값(색상, 크기, 여백 비율, 목업 좌표 등)은 반드시 `src/lib/canvas.ts`의 `DESIGN_TOKENS` 또는 `app/globals.css`의 CSS 변수에서 가져온다. 컴포넌트에 직접 숫자 하드코딩 금지.
- **CRITICAL: TDD** — 새 함수/훅 구현 전에 테스트를 먼저 작성한다. 테스트가 RED인 상태를 확인한 뒤 구현한다.
- **CRITICAL: 공유 서브컴포넌트** — `ThumbnailCanvas`와 `DetailCanvas`는 `BackgroundLayer`, `TextOverlay` 서브컴포넌트를 반드시 공유한다. 같은 스타일 값을 복붙하지 않는다.
- **CRITICAL: html2canvas scale** — `DESIGN_TOKENS.canvas.exportScale` (값: 2)로 고정한다. 리터럴 `2` 직접 사용 금지.
- **CRITICAL: hidden DOM** — html2canvas 대상 캔버스를 `display: none`으로 숨기지 않는다. `visibility: hidden; position: absolute; pointer-events: none`만 사용한다.
- **CRITICAL: data URL 배경** — `background-image`에 public 파일 경로(`url('/noise.svg')` 등)를 사용하지 않는다. `data:image/svg+xml` URL만 사용한다 (html2canvas CORS 회피).

## 명령어

```bash
npm run dev      # 개발 서버
npm run build    # 프로덕션 빌드
npm run lint     # ESLint
npm test         # Vitest (watch 없이 1회 실행)
```

## 디렉토리 구조

```
src/
  app/           # Next.js App Router (page.tsx, layout.tsx, globals.css)
  components/
    canvas/      # 캔버스 컴포넌트 (BackgroundLayer, TextOverlay, ThumbnailCanvas, DetailCanvas, IphoneMockup, ImacMockup)
    editor/      # 에디터 UI (ImageUploader, ModeToggle, TextInput, BackgroundPicker)
    ui/          # 공용 UI (DownloadButton)
  hooks/         # 커스텀 훅 (useImageUpload, useHtml2Canvas)
  lib/           # 유틸 (canvas.ts — DESIGN_TOKENS 포함)
  types/         # 타입 정의 (editor.ts)
```