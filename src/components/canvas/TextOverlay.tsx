import { DESIGN_TOKENS } from '@/lib/canvas'

interface TextOverlayProps {
  projectName: string
  projectDesc: string
  canvasWidth: number
  x: number
  yCenter?: boolean
  yAbsolute?: number
}

const T = DESIGN_TOKENS.text

export default function TextOverlay({
  projectName,
  projectDesc,
  canvasWidth,
  x,
  yCenter,
  yAbsolute,
}: TextOverlayProps) {
  if (!projectName) return null

  const nameFontSize = T.nameRatio * canvasWidth
  const descFontSize = T.descRatio * canvasWidth

  const commonStyle: React.CSSProperties = {
    fontFamily: T.fontFamily,
    color: T.color,
    lineHeight: T.lineHeight,
    letterSpacing: T.letterSpacing,
    wordBreak: 'keep-all',
  }

  const containerStyle: React.CSSProperties = {
    position: 'absolute',
    left: x,
    ...(yCenter
      ? { top: '50%', transform: 'translateY(-50%)' }
      : { top: yAbsolute }),
  }

  return (
    <div style={containerStyle}>
      <div
        style={{
          ...commonStyle,
          fontSize: nameFontSize,
          fontWeight: T.nameWeight,
          overflow: 'hidden',
          whiteSpace: 'nowrap',
          textOverflow: 'ellipsis',
          maxWidth: `${canvasWidth * 0.6}px`,
        }}
      >
        {projectName}
      </div>
      {projectDesc && (
        <div
          style={{
            ...commonStyle,
            fontSize: descFontSize,
            fontWeight: T.descWeight,
            marginTop: DESIGN_TOKENS.padding.textGap,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {projectDesc}
        </div>
      )}
    </div>
  )
}
