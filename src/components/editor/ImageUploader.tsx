'use client'

import { useEffect, useRef, useState } from 'react'
import { X, Upload } from 'lucide-react'
import type { DeviceTarget, UploadedImage } from '@/types/editor'
import { useImageUpload } from '@/hooks/useImageUpload'

interface ImageUploaderProps {
  target: DeviceTarget
  image: UploadedImage | null
  onUpload: (img: UploadedImage) => void
  onRemove: () => void
}

const ERROR_MESSAGES = {
  unsupported_type: 'JPG, PNG, WebP만 지원합니다',
  file_too_large: '20MB 이하 파일만 업로드할 수 있습니다',
  canvas_capture_failed: '이미지 생성 실패. 새로고침 후 다시 시도해 주세요',
} as const

const LABELS: Record<DeviceTarget, string> = {
  iphone: '모바일 스크린샷',
  imac: '데스크탑 스크린샷',
}

export function ImageUploader({ target, image, onUpload, onRemove }: ImageUploaderProps) {
  const { image: hookImage, upload, remove, error } = useImageUpload(target)
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragOver, setIsDragOver] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const dragCounter = useRef(0)

  useEffect(() => {
    if (hookImage) {
      onUpload(hookImage)
      setIsLoading(false)
    }
  }, [hookImage, onUpload])

  useEffect(() => {
    if (error) setIsLoading(false)
  }, [error])

  function handleFile(file: File) {
    setIsLoading(true)
    upload(file)
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    dragCounter.current = 0
    setIsDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  function handleDragEnter(e: React.DragEvent) {
    e.preventDefault()
    dragCounter.current++
    setIsDragOver(true)
  }

  function handleDragLeave() {
    dragCounter.current--
    if (dragCounter.current === 0) setIsDragOver(false)
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault()
  }

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
    e.target.value = ''
  }

  function handleRemove(e: React.MouseEvent) {
    e.stopPropagation()
    remove()
    onRemove()
  }

  const borderClass = isDragOver
    ? 'border-solid border-[color:var(--text-disabled)]'
    : image
      ? 'border-solid border-[color:var(--border-default)]'
      : error
        ? 'border-solid border-[color:var(--semantic-error)]/40'
        : 'border-dashed border-[color:var(--border-strong)]'

  const bgClass = isDragOver ? 'bg-[color:var(--bg-card)]' : 'bg-[color:var(--bg-panel)]'

  return (
    <div>
      <div
        className={`relative rounded-md border ${borderClass} ${bgClass} cursor-pointer transition-colors duration-100`}
        onClick={() => !image && inputRef.current?.click()}
        onDrop={handleDrop}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && !image && inputRef.current?.click()}
        aria-label={LABELS[target]}
      >
        {isLoading ? (
          <div className="w-full h-20 rounded-sm bg-[color:var(--bg-subtle)] animate-pulse" />
        ) : image ? (
          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image.dataUrl}
              alt={LABELS[target]}
              className="w-full h-20 object-cover rounded-sm"
            />
            <button
              type="button"
              onClick={handleRemove}
              className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[color:var(--bg-card)] text-[color:var(--text-tertiary)] hover:text-[color:var(--text-primary)] hover:bg-[color:var(--bg-hover)] flex items-center justify-center"
            >
              <X className="w-3 h-3" strokeWidth={1.5} />
            </button>
            {image.aspectWarning && (
              <span className="absolute bottom-1.5 right-1.5 bg-[color:var(--semantic-warn-bg)] text-[color:var(--semantic-warn-fg)] text-[10px] px-1 py-0.5 rounded-sm">
                비율 불일치
              </span>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-2 p-4 h-20">
            <Upload className="w-4 h-4 text-[color:var(--text-tertiary)]" strokeWidth={1.5} />
            <span className="text-xs text-[color:var(--text-tertiary)]">{LABELS[target]}</span>
          </div>
        )}
      </div>
      {error && (
        <p className="text-[color:var(--semantic-error)] text-xs mt-1.5">{ERROR_MESSAGES[error]}</p>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleInputChange}
      />
    </div>
  )
}
