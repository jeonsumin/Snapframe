'use client'

import { useRef, useState, useEffect } from 'react'
import type { EditorState, ImageMode } from '@/types/editor'
import { DESIGN_TOKENS, calculatePreviewScale } from '@/lib/canvas'
import { ModeToggle } from '@/components/editor/ModeToggle'
import { ImageUploader } from '@/components/editor/ImageUploader'
import { TextInput } from '@/components/editor/TextInput'
import { BackgroundPicker } from '@/components/editor/BackgroundPicker'
import DownloadButton from '@/components/ui/DownloadButton'
import ThumbnailCanvas from '@/components/canvas/ThumbnailCanvas'
import DetailCanvas from '@/components/canvas/DetailCanvas'

const INITIAL_STATE: EditorState = {
  mode: 'thumbnail',
  mobileImage: null,
  desktopImage: null,
  projectName: '',
  projectDesc: '',
  background: 'dark-flat',
}

export default function Home() {
  const [state, setState] = useState<EditorState>(INITIAL_STATE)
  const [previewOpacity, setPreviewOpacity] = useState(1)
  const [availableSize, setAvailableSize] = useState({ w: 0, h: 0 })

  const previewRef = useRef<HTMLDivElement>(null)
  const thumbnailRef = useRef<HTMLDivElement>(null)
  const detailRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = previewRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => {
      setAvailableSize({ w: entry.contentRect.width, h: entry.contentRect.height })
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  function handleModeChange(newMode: ImageMode) {
    setPreviewOpacity(0)
    setTimeout(() => {
      setState((prev) => ({ ...prev, mode: newMode }))
      setPreviewOpacity(1)
    }, 150)
  }

  const canvasW =
    state.mode === 'thumbnail' ? DESIGN_TOKENS.canvas.thumbnail.w : DESIGN_TOKENS.canvas.detail.w
  const canvasH =
    state.mode === 'thumbnail' ? DESIGN_TOKENS.canvas.thumbnail.h : DESIGN_TOKENS.canvas.detail.h

  const scale =
    availableSize.w > 0 && availableSize.h > 0
      ? calculatePreviewScale(canvasW, canvasH, availableSize.w, availableSize.h)
      : 0

  const isDownloadDisabled = !state.mobileImage && !state.desktopImage
  const downloadRef = (
    state.mode === 'thumbnail' ? thumbnailRef : detailRef
  ) as React.RefObject<HTMLDivElement>

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <header className="h-12 flex items-center px-4 border-b border-[color:var(--border-default)] flex-shrink-0">
        <span className="text-sm font-semibold text-[color:var(--text-primary)]">Snapframe</span>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Settings panel */}
        <aside className="w-72 flex-shrink-0 overflow-y-auto border-r border-[color:var(--border-default)] bg-[color:var(--bg-panel)]">
          <div className="border-b border-[color:var(--border-default)] px-4 py-4">
            <p className="text-xs font-medium text-[color:var(--text-tertiary)] uppercase tracking-wider mb-3">
              모드
            </p>
            <ModeToggle mode={state.mode} onChange={handleModeChange} />
          </div>

          <div className="border-b border-[color:var(--border-default)] px-4 py-4">
            <p className="text-xs font-medium text-[color:var(--text-tertiary)] uppercase tracking-wider mb-3">
              모바일 이미지
            </p>
            <ImageUploader
              target="iphone"
              image={state.mobileImage}
              onUpload={(img) => setState((prev) => ({ ...prev, mobileImage: img }))}
              onRemove={() => setState((prev) => ({ ...prev, mobileImage: null }))}
            />
          </div>

          <div className="border-b border-[color:var(--border-default)] px-4 py-4">
            <p className="text-xs font-medium text-[color:var(--text-tertiary)] uppercase tracking-wider mb-3">
              데스크탑 이미지
            </p>
            <ImageUploader
              target="imac"
              image={state.desktopImage}
              onUpload={(img) => setState((prev) => ({ ...prev, desktopImage: img }))}
              onRemove={() => setState((prev) => ({ ...prev, desktopImage: null }))}
            />
          </div>

          <div className="border-b border-[color:var(--border-default)] px-4 py-4">
            <p className="text-xs font-medium text-[color:var(--text-tertiary)] uppercase tracking-wider mb-3">
              텍스트
            </p>
            <div className="flex flex-col gap-3">
              <TextInput
                label="프로젝트명"
                value={state.projectName}
                onChange={(v) => setState((prev) => ({ ...prev, projectName: v }))}
                maxLength={40}
                placeholder="프로젝트 이름"
              />
              <TextInput
                label="설명"
                value={state.projectDesc}
                onChange={(v) => setState((prev) => ({ ...prev, projectDesc: v }))}
                maxLength={80}
                multiline
                placeholder="프로젝트 설명"
              />
            </div>
          </div>

          <div className="px-4 py-4">
            <p className="text-xs font-medium text-[color:var(--text-tertiary)] uppercase tracking-wider mb-3">
              배경
            </p>
            <BackgroundPicker
              value={state.background}
              onChange={(v) => setState((prev) => ({ ...prev, background: v }))}
            />
          </div>
        </aside>

        {/* Canvas area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div
            ref={previewRef}
            className="flex-1 flex items-center justify-center bg-[color:var(--canvas-preview-bg)]"
          >
            {scale > 0 && (
              <div
                style={{
                  transform: `scale(${scale})`,
                  transformOrigin: 'center center',
                  opacity: previewOpacity,
                  transition: 'opacity 150ms ease',
                  filter: 'drop-shadow(0 24px 60px rgba(0,0,0,0.8))',
                }}
              >
                {state.mode === 'thumbnail' ? (
                  <ThumbnailCanvas state={state} />
                ) : (
                  <DetailCanvas state={state} />
                )}
              </div>
            )}
          </div>

          <div className="h-14 flex items-center justify-end px-4 border-t border-[color:var(--border-default)] flex-shrink-0">
            <DownloadButton
              canvasRef={downloadRef}
              mode={state.mode}
              projectName={state.projectName}
              disabled={isDownloadDisabled}
            />
          </div>
        </div>
      </div>

      {/* Hidden export canvases — fixed position keeps them out of the layout */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          visibility: 'hidden',
          pointerEvents: 'none',
        }}
      >
        <div ref={thumbnailRef}>
          <ThumbnailCanvas state={state} />
        </div>
        <div ref={detailRef}>
          <DetailCanvas state={state} />
        </div>
      </div>
    </div>
  )
}
