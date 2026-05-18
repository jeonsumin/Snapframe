# PRD: Snapframe — 포트폴리오 이미지 생성기

## Problem Statement

개발자·디자이너가 포트폴리오 사이트에 올릴 프로젝트 스크린샷을 반듯하게 만들려면 Figma·Sketch 같은 디자인 툴을 열어 목업 프레임을 직접 조합해야 한다. 이 과정은 반복적이고, 툴 없이는 불가능하며, 결과물의 스타일이 프로젝트마다 달라진다.

## Solution

스크린샷을 드롭하면 아이폰·아이맥 SVG 목업에 자동 배치되고, 프로젝트명·설명·배경 프리셋을 조합해 **포트폴리오 그리드용 썸네일(1200×750)**과 **프로젝트 상세 히어로 이미지(1600×900)**를 일관된 스타일로 즉시 PNG로 내보낸다. 모든 처리는 브라우저 안에서 완결된다.

## User Stories

1. As a developer, I want to drag and drop a mobile screenshot onto a dropzone, so that the iPhone mockup is immediately populated without any manual setup.
2. As a developer, I want to drag and drop a desktop screenshot, so that the iMac mockup is populated alongside the iPhone.
3. As a user, I want to click the dropzone as an alternative to drag and drop, so that I can upload from a file dialog.
4. As a user, I want to see an error message when I upload a HEIC file, so that I understand why the upload failed and know what format to use instead.
5. As a user, I want to see an error when my file exceeds 20MB, so that the app doesn't freeze or show a blank screen.
6. As a user, I want to re-upload the same file back-to-back, so that I can overwrite a bad upload without refreshing.
7. As a user, I want to upload multiple files at once and have only the first processed, so that the app handles accidental multi-file drops gracefully.
8. As a user, I want drag-over highlighting to disappear when I leave the dropzone area, so that the UI feels responsive and not glitchy.
9. As a user, I want to remove an uploaded image with an X button, so that I can reset a dropzone and try a different screenshot.
10. As a user, I want to see an aspect ratio warning badge on my uploaded image when it doesn't match the target mockup's expected ratio, so that I can decide whether to find a better screenshot.
11. As a user, I want the aspect ratio warning to be advisory only (not blocking), so that I can proceed even with a mismatched image.
12. As a user, I want to type a project name and see it update on the canvas in real time, so that I can iterate quickly.
13. As a user, I want to type a project description and see it update on the canvas, so that I can preview the full composition.
14. As a user, I want a character counter on the project name field, so that I know how close I am to the 40-character limit.
15. As a user, I want a character counter on the description field, so that I know how close I am to the 80-character limit.
16. As a user, I want the canvas text to auto-clip at 1 line for the project name and 2 lines for the description, so that long text never breaks the layout.
17. As a user, I want to choose between three background presets (flat, noise, grid), so that I can set a consistent visual backdrop.
18. As a user, I want the selected background to update on the canvas instantly, so that I can compare options side by side in real time.
19. As a user, I want to toggle between Thumbnail mode and Detail mode, so that I can generate both sizes from the same session.
20. As a user, I want the canvas to fade-transition when I switch modes, so that the layout change is visually smooth.
21. As a user, I want the thumbnail canvas (1200×750) to show a single device mockup on the right and text on the left, so that it works as a portfolio grid card.
22. As a user, I want the thumbnail to default to the iPhone mockup when both images are uploaded, so that the most visually impactful device is shown.
23. As a user, I want the thumbnail to automatically use the iMac mockup when only a desktop screenshot is provided, so that the canvas is never empty.
24. As a user, I want the detail canvas (1600×900) to show both iPhone and iMac in a layered composition, so that the hero image communicates the full scope of the project.
25. As a user, I want the iPhone to visually overlap the iMac in the detail view, so that the layout looks dynamic rather than two items side by side.
26. As a user, I want partial uploads to render the missing mockup as a faded placeholder, so that the composition doesn't collapse when one image is missing.
27. As a user, I want the download button to be disabled when no image has been uploaded, so that I never download an empty canvas.
28. As a user, I want the download button to lock during processing (showing "저장 중..."), so that I can't accidentally trigger duplicate exports.
29. As a user, I want the exported PNG to be 2× scale (2400×1500 for thumbnail, 3200×1800 for detail), so that the image is crisp on retina displays.
30. As a user, I want the exported file to be named `{projectName}-thumbnail.png` or `{projectName}-detail.png`, so that my downloads folder stays organised.
31. As a user, I want any special characters in the project name to be stripped from the filename, so that the download doesn't fail on any OS.
32. As a user, I want the canvas preview to scale responsively to fit my browser window, so that I always see the full composition without scrolling.
33. As a user, I want the thumbnail and detail images of the same project to share the same background, font, and padding, so that my portfolio looks like a coherent design system.
34. As a user on iOS Safari, I want the image to open in a new tab instead of triggering a download, so that I can long-press to save it.
35. As a user, I want an inline error message below the download button when canvas capture fails, so that I know to refresh and try again.

## Implementation Decisions

### Module breakdown

**Module 1 — `lib/canvas.ts` (deep, pure)**  
Encapsulates all design constants and pure utility functions. Nothing in here touches the DOM.
- `DESIGN_TOKENS`: single source of truth for canvas dimensions, padding ratios, text size ratios, mockup coordinates, placeholder styles, background preset config.
- `validateFile(file)`: checks MIME type and size, returns `ValidationResult`.
- `getAspectWarning(naturalWidth, naturalHeight, target)`: returns `boolean` — true when ratio deviation exceeds 20%.
- `toFilename(projectName, mode)`: slugifies project name, appends `-thumbnail.png` / `-detail.png`.
- `calculatePreviewScale(canvasW, canvasH, availableW, availableH)`: returns CSS scale factor (capped at 0.92 of available space).

**Module 2 — `useImageUpload` (deep hook)**  
Accepts a `DeviceTarget`, handles the full upload pipeline: validate → FileReader → build `UploadedImage` (including `aspectWarning`). Returns `{ image, upload, remove, error }`. No UI concerns.

**Module 3 — `IphoneMockup` / `ImacMockup` (SVG components)**  
Stateless SVG mockups using `<clipPath>` to mask the screen region. Accept `dataUrl: string | null` and `opacity?: number`. When `dataUrl` is null, render a dark placeholder rect. Coordinates sourced entirely from `DESIGN_TOKENS.mockup`.

**Module 4 — `BackgroundLayer` / `TextOverlay` (shared sub-components)**  
Both `ThumbnailCanvas` and `DetailCanvas` compose from these two shared primitives, guaranteeing visual consistency.
- `BackgroundLayer`: renders the correct background preset using `data:image/svg+xml` overlay.
- `TextOverlay`: renders project name + description using canvas-relative font sizes from `DESIGN_TOKENS.text`.

**Module 5 — `ThumbnailCanvas` / `DetailCanvas`**  
Layout-only components. Receive `EditorState` and `hidden?: boolean`. When `hidden=true`, the element exists in the DOM but is invisible (`visibility: hidden; position: absolute; pointer-events: none`) — this is the target for html2canvas.

**Module 6 — `useHtml2Canvas` (deep hook)**  
Wraps html2canvas with three safety guards: `document.fonts.ready`, SVG `<image>` load promises, and a try/catch. Returns `{ capture, isCapturing }`. Handles iOS Safari `window.open` fallback internally.

**Module 7 — Editor assembly (`app/page.tsx` + editor components)**  
Thin layer. Manages `EditorState` with a single `useState`. Renders the 2-column layout. Delegates all logic to the hooks above.

### Key architectural decisions

- **Client-only**: no server, no API routes, no external uploads. All processing stays in the browser (ADR-001).
- **SVG mockups**: `<clipPath>` masking instead of Canvas 2D compositing. html2canvas handles SVG directly (ADR-002).
- **Dual DOM**: visible preview (CSS-scaled) + hidden export DOM (native size) coexist. html2canvas targets the hidden one (ADR-004).
- **`xMidYMid slice`**: all mockup screens use cover cropping — no letterbox gaps (ADR-006).
- **`document.fonts.ready` gate**: prevents fallback-font export artifacts (ADR-007).
- **`DESIGN_TOKENS` as single source**: both canvas components import the same token object — style drift is structurally impossible.

### State shape

```ts
interface EditorState {
  mode:         'thumbnail' | 'detail'
  mobileImage:  UploadedImage | null   // { dataUrl, naturalWidth, naturalHeight, aspectWarning }
  desktopImage: UploadedImage | null
  projectName:  string                 // max 40 chars, newlines stripped
  projectDesc:  string                 // max 80 chars, newlines stripped
  background:   'dark-flat' | 'dark-noise' | 'dark-grid'
}
```

### Canvas export dimensions
| Mode | Logical | Export (scale ×2) |
|------|---------|-------------------|
| Thumbnail | 1200×750 | 2400×1500 |
| Detail | 1600×900 | 3200×1800 |

Scale is fixed at 2. Scale 3 is forbidden (would exceed iOS Safari's 4096×4096 canvas limit at detail size).

### File validation rules
- Allowed MIME: `image/jpeg`, `image/png`, `image/webp`
- Max size: 20MB (checked before FileReader, prevents main-thread block)
- HEIC rejected: browser cannot decode without server-side conversion
- Multi-file drop: first file only, rest silently ignored

## Testing Decisions

**What makes a good test here**: test the _contract_ of each module (inputs → outputs, valid states → correct behaviour), not internal implementation. Avoid testing which CSS class was applied or which sub-component rendered.

**Modules to test:**

1. **`lib/canvas.ts` — unit tests (highest priority)**  
   These are pure functions with no side effects — the easiest and most valuable tests to write.
   - `validateFile`: test each rejection branch (HEIC, oversized, unsupported extension) and the happy path.
   - `getAspectWarning`: test portrait image on iphone target (no warning), landscape image on iphone target (warning), exact-match (no warning), 19% deviation (no warning), 21% deviation (warning).
   - `toFilename`: test Korean input, special characters, empty string, very long name (>40 chars truncated to slug).

2. **`useImageUpload` — hook tests**  
   Use `renderHook` from `@testing-library/react`. Mock `FileReader` to control the async flow. Test that invalid files surface the correct `ValidationError` without calling `FileReader`, and that valid files produce a correctly shaped `UploadedImage` including `aspectWarning`.

**Modules not tested (acceptable tradeoffs):**
- SVG mockup components: visual correctness only verifiable by eye; snapshot tests add fragile coupling to SVG coordinate values.
- Canvas layout components: html2canvas output quality requires visual/e2e testing outside the unit test scope.
- `useHtml2Canvas`: requires a real DOM and mocking html2canvas; deferred to manual QA.

## Out of Scope

- Server-side image processing or storage
- User accounts, login, or saved history
- Custom mockup SVG editing
- Batch processing of multiple projects
- Watermarks or monetization
- Mobile/responsive support (minimum 1024px width)
- HEIC file conversion
- Undo/redo history

## Further Notes

- The `dark-noise` and `dark-grid` background presets use `data:image/svg+xml` overlays so that html2canvas can render them without CORS issues (cross-origin `background-image` URLs would taint the canvas).
- Noto Sans KR is not `preload`ed because the font file is large (~2MB). It is loaded with `display: swap`, meaning Korean text will briefly show in a system fallback font on first load before the web font kicks in. This is acceptable since the canvas capture is gated on `document.fonts.ready`.
- The hidden export DOM (for html2canvas) must not accidentally receive focus or intercept pointer events. Use `visibility: hidden; position: absolute; pointer-events: none; tabIndex={-1}`.
