'use client'

import { DESIGN_TOKENS } from '@/lib/canvas'
import type { BackgroundPreset } from '@/types/editor'

interface BackgroundPickerProps {
  value: BackgroundPreset
  onChange: (v: BackgroundPreset) => void
}

const noiseSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200">
  <filter id="noise">
    <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch"/>
    <feColorMatrix type="saturate" values="0"/>
    <feBlend in="SourceGraphic" mode="multiply"/>
  </filter>
  <rect width="100%" height="100%" filter="url(#noise)" opacity="0.08"/>
</svg>`

const gridSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24">
  <circle cx="1" cy="1" r="1" fill="#333333"/>
</svg>`

const noiseDataUrl = `data:image/svg+xml,${encodeURIComponent(noiseSvg)}`
const gridDataUrl = `data:image/svg+xml,${encodeURIComponent(gridSvg)}`

const PRESETS: { value: BackgroundPreset; style: React.CSSProperties }[] = [
  {
    value: 'dark-flat',
    style: { backgroundColor: DESIGN_TOKENS.background['dark-flat'].color },
  },
  {
    value: 'dark-noise',
    style: {
      backgroundColor: DESIGN_TOKENS.background['dark-noise'].color,
      backgroundImage: `url("${noiseDataUrl}")`,
      backgroundRepeat: 'repeat',
    },
  },
  {
    value: 'dark-grid',
    style: {
      backgroundColor: DESIGN_TOKENS.background['dark-grid'].color,
      backgroundImage: `url("${gridDataUrl}")`,
      backgroundRepeat: 'repeat',
      backgroundSize: '24px 24px',
    },
  },
]

export function BackgroundPicker({ value, onChange }: BackgroundPickerProps) {
  return (
    <div className="flex gap-2">
      {PRESETS.map((preset) => (
        <button
          key={preset.value}
          onClick={() => onChange(preset.value)}
          aria-pressed={value === preset.value}
          style={preset.style}
          className={`w-14 h-9 rounded-sm ${
            value === preset.value
              ? 'ring-1 ring-white ring-offset-1 ring-offset-[color:var(--bg-panel)]'
              : 'border border-[color:var(--border-default)] hover:border-[color:var(--border-strong)]'
          }`}
        />
      ))}
    </div>
  )
}
