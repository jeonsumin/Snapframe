'use client'

import { useHtml2Canvas } from '@/hooks/useHtml2Canvas'
import { toFilename } from '@/lib/canvas'
import type { ImageMode } from '@/types/editor'

interface DownloadButtonProps {
  canvasRef: React.RefObject<HTMLDivElement>
  mode: ImageMode
  projectName: string
  disabled: boolean
}

export default function DownloadButton({ canvasRef, mode, projectName, disabled }: DownloadButtonProps) {
  const { capture, isCapturing, captureError } = useHtml2Canvas()

  async function handleClick() {
    if (!canvasRef.current) return
    await capture(canvasRef.current, toFilename(projectName, mode))
  }

  const isDisabled = disabled || isCapturing

  return (
    <div>
      <button
        onClick={handleClick}
        disabled={isDisabled}
        className={
          isDisabled
            ? 'rounded-md bg-[var(--bg-card)] text-[var(--text-disabled)] border border-[var(--border-default)] cursor-not-allowed px-5 py-2 text-sm'
            : 'rounded-md bg-white text-black text-sm font-medium hover:bg-[#e5e5e5] px-5 py-2 transition-colors duration-100'
        }
      >
        {isCapturing ? '저장 중...' : 'PNG 저장'}
      </button>
      {captureError && (
        <p className="text-[var(--semantic-error)] text-xs mt-1.5">
          이미지 생성 실패. 새로고침 후 다시 시도해 주세요
        </p>
      )}
    </div>
  )
}
