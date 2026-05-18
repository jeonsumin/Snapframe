import { DESIGN_TOKENS } from '@/lib/canvas'
import type { BackgroundPreset } from '@/types/editor'

interface BackgroundLayerProps {
  preset: BackgroundPreset
  width: number
  height: number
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

const baseStyle: React.CSSProperties = {
  position: 'absolute',
  top: 0,
  left: 0,
  width: '100%',
  height: '100%',
}

export default function BackgroundLayer({ preset }: BackgroundLayerProps) {
  const bgColor = DESIGN_TOKENS.background[preset].color

  if (preset === 'dark-noise') {
    return (
      <div
        style={{
          ...baseStyle,
          backgroundColor: bgColor,
          backgroundImage: `url("${noiseDataUrl}")`,
          backgroundRepeat: 'repeat',
        }}
      />
    )
  }

  if (preset === 'dark-grid') {
    return (
      <div
        style={{
          ...baseStyle,
          backgroundColor: bgColor,
          backgroundImage: `url("${gridDataUrl}")`,
          backgroundRepeat: 'repeat',
          backgroundSize: '24px 24px',
        }}
      />
    )
  }

  return <div style={{ ...baseStyle, backgroundColor: bgColor }} />
}
