import { DESIGN_TOKENS } from '@/lib/canvas'
import type { EditorState } from '@/types/editor'
import BackgroundLayer from './BackgroundLayer'
import IphoneMockup from './IphoneMockup'
import ImacMockup from './ImacMockup'
import TextOverlay from './TextOverlay'

interface ThumbnailCanvasProps {
  state: EditorState
  hidden?: boolean
}

const { thumbnail } = DESIGN_TOKENS.canvas
const iphone = DESIGN_TOKENS.mockup.iphone
const imac = DESIGN_TOKENS.mockup.imac

export default function ThumbnailCanvas({ state, hidden }: ThumbnailCanvasProps) {
  const hiddenStyle: React.CSSProperties = hidden
    ? { visibility: 'hidden', position: 'absolute', pointerEvents: 'none' }
    : {}

  const useMobile = state.mobileImage !== null
  const deviceDataUrl = useMobile
    ? state.mobileImage!.dataUrl
    : (state.desktopImage?.dataUrl ?? null)

  // Compute mockup size for centering in the device zone (x=600, w=520)
  const deviceZoneX = 600
  const deviceZoneW = 520

  let mockupW: number
  let mockupH: number
  if (useMobile) {
    mockupH = iphone.thumbnailH
    // iPhone aspect: viewBox 290×628
    mockupW = Math.round((290 / 628) * mockupH)
  } else {
    mockupH = imac.thumbnailH
    // iMac aspect: viewBox 860×640
    mockupW = Math.round((860 / 640) * mockupH)
  }

  const mockupX = deviceZoneX + (deviceZoneW - mockupW) / 2
  const mockupY = (thumbnail.h - mockupH) / 2

  const opacity =
    !state.mobileImage && !state.desktopImage ? DESIGN_TOKENS.placeholder.opacity : 1

  return (
    <div
      style={{
        position: 'relative',
        overflow: 'hidden',
        width: thumbnail.w,
        height: thumbnail.h,
        ...hiddenStyle,
      }}
      tabIndex={hidden ? -1 : undefined}
    >
      <BackgroundLayer preset={state.background} width={thumbnail.w} height={thumbnail.h} />

      <TextOverlay
        projectName={state.projectName}
        projectDesc={state.projectDesc}
        canvasWidth={thumbnail.w}
        x={DESIGN_TOKENS.padding.outer}
        yCenter
      />

      <div
        style={{
          position: 'absolute',
          left: mockupX,
          top: mockupY,
          width: mockupW,
          height: mockupH,
          zIndex: 1,
        }}
      >
        {useMobile ? (
          <IphoneMockup dataUrl={deviceDataUrl} opacity={opacity} />
        ) : (
          <ImacMockup dataUrl={deviceDataUrl} opacity={opacity} />
        )}
      </div>
    </div>
  )
}
