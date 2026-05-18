# Step 4: image-upload

## 읽어야 할 파일

먼저 아래 파일들을 읽고 프로젝트의 아키텍처와 설계 의도를 파악하라:

- `/docs/ARCHITECTURE.md` — useImageUpload 엣지 케이스 처리, 이미지 검증 코드 패턴
- `/docs/UI_GUIDE.md` — § ② 업로드 드롭존 상태별 외형, dragLeave 주의사항
- `/docs/ADR.md` — ADR-009 (파일 크기·HEIC 정책), ADR-006 (비율 경고)
- `src/types/editor.ts` — `DeviceTarget`, `UploadedImage`, `ValidationError`, `ValidationResult`
- `src/lib/canvas.ts` — `validateFile`, `getAspectWarning` (이미 구현됨)

이전 step의 `validateFile`과 `getAspectWarning`을 직접 읽고, 이 함수들의 시그니처와 반환값을 파악한 뒤 훅에서 사용한다.

## 작업

### `src/hooks/useImageUpload.ts` — 테스트 우선 작성 (TDD)

**먼저 `src/hooks/useImageUpload.test.ts`를 작성하고, 테스트가 RED인 상태를 확인한 뒤 구현한다.**

#### 테스트 케이스

- HEIC 파일 전달 → `error === 'unsupported_type'`, `image === null`
- 20MB 초과 파일 전달 → `error === 'file_too_large'`, FileReader가 호출되지 않음
- 유효한 PNG 전달 → `image.dataUrl`이 `data:image/png;base64,...` 형태
- 유효한 portrait PNG (390×844), iphone target → `image.aspectWarning === false`
- 유효한 landscape PNG (1920×1080), iphone target → `image.aspectWarning === true`
- `remove()` 호출 → `image === null`, `error === null`
- 에러 상태에서 유효한 파일 재업로드 → `error`가 `null`로 초기화됨

#### 훅 구현

시그니처:
```ts
function useImageUpload(target: DeviceTarget): {
  image:   UploadedImage | null
  upload:  (file: File) => void
  remove:  () => void
  error:   ValidationError | null
}
```

`upload(file)` 내부 흐름:
1. 기존 `error`를 null로 초기화
2. `validateFile(file)` 호출 → `ok: false`이면 `error` 세팅 후 return (FileReader 호출 안 함)
3. `FileReader.readAsDataURL(file)` → `onload` 콜백에서:
   - 임시 `new Image()` 생성 → `onload`에서 `naturalWidth`, `naturalHeight` 추출
   - `getAspectWarning(naturalWidth, naturalHeight, target)` 호출
   - `UploadedImage` 객체 조립 → `image` state 업데이트

### `src/components/editor/ImageUploader.tsx`

Props:
```ts
interface ImageUploaderProps {
  target:   DeviceTarget
  image:    UploadedImage | null
  onUpload: (img: UploadedImage) => void
  onRemove: () => void
}
```

- 내부적으로 `useImageUpload(target)` 훅을 사용한다
- 훅의 `image` 변화를 감지하여 `onUpload` 콜백 호출 (useEffect)
- 드롭존 5개 상태 구현 (UI_GUIDE.md § ② 표 참조):
  - **기본**: dashed border `--border-strong`, 업로드 아이콘 + 레이블
  - **드래그오버**: solid border `--text-disabled`, bg `--bg-card`
  - **이미지 있음**: solid border `--border-default`, 썸네일(`object-cover`) + X 버튼 + 비율 경고 배지
  - **에러**: solid border `--semantic-error` 40% 투명도, 드롭존 하단 인라인 에러 텍스트
  - **로딩 중**: 썸네일 자리에 `animate-pulse` skeleton

`dragLeave` 오발화 방지 (반드시 구현):
```
dragEnter 시 카운터 +1
dragLeave 시 카운터 -1, 카운터가 0이 됐을 때만 하이라이트 OFF
```

숨겨진 `<input type="file">`:
- `accept="image/jpeg,image/png,image/webp"` (HEIC는 accept에 포함하지 않음)
- 드롭존 클릭 시 `inputRef.current.click()`
- 업로드 완료 후 즉시 `input.value = ''` (동일 파일 재선택 보장)
- drop 이벤트: `e.dataTransfer.files[0]` — 첫 번째 파일만 처리

비율 경고 배지 (이미지 있는 상태에서만):
- `image.aspectWarning === true` 일 때만 렌더
- 위치: 드롭존 썸네일 우하단 `absolute bottom-1.5 right-1.5`
- 스타일: `bg-[--semantic-warn-bg] text-[--semantic-warn-fg] text-[10px] px-1 py-0.5 rounded-sm`
- 텍스트: `"비율 불일치"`

## Acceptance Criteria

```bash
npm test -- src/hooks/useImageUpload.test.ts  # 모든 테스트 통과
npm run build                                  # 컴파일 에러 없음
npm run lint                                   # lint 에러 없음
```

수동 확인 (브라우저):
- 유효한 PNG 드롭 → 드롭존에 썸네일 표시
- HEIC 드롭 → "JPG, PNG, WebP만 지원합니다" 인라인 에러 표시
- 동일 파일 두 번 드롭 → 두 번째도 정상 처리
- 드래그 중 드롭존 내부 자식 요소 위로 이동해도 하이라이트가 깜빡이지 않음

## 검증 절차

1. 위 AC 커맨드를 실행한다.
2. 아키텍처 체크리스트:
   - `upload()` 내부에서 `validateFile` 실패 시 FileReader가 실행되지 않는가?
   - `input.value = ''` 초기화가 업로드 완료 후 실행되는가?
   - 에러 메시지가 토스트나 모달이 아닌 드롭존 하단 인라인으로 표시되는가?
3. `phases/0-mvp/index.json`의 step 4 업데이트:
   - 성공 → `"status": "completed"`, `"summary": "useImageUpload 훅(검증·FileReader·aspectWarning) 구현 및 테스트 통과, ImageUploader 드롭존 5상태 구현"`
   - 3회 재시도 후 실패 → `"status": "error"`, `"error_message": "구체적 에러"`

## 금지사항

- 테스트 없이 훅 구현 코드를 먼저 작성하지 마라. 이유: CRITICAL TDD 규칙.
- `dragLeave` 이벤트를 카운터 없이 직접 처리하지 마라. 이유: 드롭존 내부 자식 요소로 이동할 때 `dragLeave`가 발화하여 하이라이트가 깜빡인다. UX 버그.
- `dragOver`에서 `e.preventDefault()`를 빼지 마라. 이유: 브라우저 기본 동작 방지가 없으면 `drop` 이벤트가 발화하지 않는다.
- HEIC를 `<input accept>`에 추가하지 마라. 이유: 파일 선택 다이얼로그에서 HEIC를 선택할 수 없게 해야 한다. 드롭은 accept와 무관하므로 훅에서도 reject한다.
- 에러 메시지를 `alert()`, `toast`, 모달로 표시하지 마라. 이유: UI_GUIDE.md — 인라인 텍스트만 허용.
