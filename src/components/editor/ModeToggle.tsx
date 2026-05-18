'use client'

import type { ImageMode } from '@/types/editor'

interface ModeToggleProps {
  mode: ImageMode
  onChange: (m: ImageMode) => void
}

const MODES: { value: ImageMode; label: string }[] = [
  { value: 'thumbnail', label: '썸네일' },
  { value: 'detail', label: '상세' },
]

export function ModeToggle({ mode, onChange }: ModeToggleProps) {
  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    const idx = MODES.findIndex((m) => m.value === mode)
    const next = (idx + (e.key === 'ArrowRight' ? 1 : -1) + MODES.length) % MODES.length
    onChange(MODES[next].value)
  }

  return (
    <div
      role="tablist"
      className="rounded-lg bg-[color:var(--bg-card)] p-1 flex"
      onKeyDown={handleKeyDown}
    >
      {MODES.map(({ value, label }) => (
        <button
          key={value}
          role="tab"
          aria-selected={mode === value}
          onClick={() => onChange(value)}
          className={`rounded-md px-3 py-1.5 text-sm transition-colors duration-100 ${
            mode === value
              ? 'bg-[color:var(--bg-hover)] text-[color:var(--text-primary)] font-medium'
              : 'text-[color:var(--text-tertiary)] hover:text-[color:var(--text-secondary)]'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
