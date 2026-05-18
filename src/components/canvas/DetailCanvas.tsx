import { DESIGN_TOKENS } from '@/lib/canvas'
import type { EditorState } from '@/types/editor'
import BackgroundLayer from './BackgroundLayer'
import IphoneMockup from './IphoneMockup'
import ImacMockup from './ImacMockup'
import TextOverlay from './TextOverlay'

interface DetailCanvasProps {
  state: EditorState
  hidden?: boolean
}

const { detail } = DESIGN_TOKENS.canvas
const iphone = DESIGN_TOKENS.mockup.iphone
const imac = DESIGN_TOKENS.mockup.imac

// Design.md § 5 Detail measurements
const IMAC_X = 280
const IMAC_Y = 110
const IMAC_H = imac.detailH   // 518

const IPHONE_X = 80
const IPHONE_Y = 110
const IPHONE_H = iphone.detailH // 580
const IPHONE_W = Math.round((290 / 628) * IPHONE_H)

const TEXT_Y = 730

export default function DetailCanvas({ state, hidden }: DetailCanvasProps) {
  const hiddenStyle: React.CSSProperties = hidden
    ? { visibility: 'hidden', position: 'absolute', pointerEvents: 'none' }
    : {}

  const bothNull = !state.mobileImage && !state.desktopImage
  const placeholderOpacity = DESIGN_TOKENS.placeholder.opacity

  return (
    <div
      style={{
        position: 'relative',
        overflow: 'hidden',
        width: detail.w,
        height: detail.h,
        ...hiddenStyle,
      }}
      tabIndex={hidden ? -1 : undefined}
    >
      <BackgroundLayer preset={state.background} width={detail.w} height={detail.h} />

      {/* iMac — z-index 1 (behind iPhone) */}
      <div
        style={{
          position: 'absolute',
          left: IMAC_X,
          top: IMAC_Y,
          width: 880,
          height: IMAC_H,
          zIndex: 1,
        }}
      >
        <ImacMockup
          dataUrl={state.desktopImage?.dataUrl ?? null}
          opacity={bothNull ? placeholderOpacity : 1}
        />
      </div>

      {/* iPhone — z-index 2 (in front) */}
      <div
        style={{
          position: 'absolute',
          left: IPHONE_X,
          top: IPHONE_Y,
          width: IPHONE_W,
          height: IPHONE_H,
          zIndex: 2,
        }}
      >
        <IphoneMockup
          dataUrl={state.mobileImage?.dataUrl ?? null}
          opacity={bothNull ? placeholderOpacity : 1}
        />
      </div>

      <TextOverlay
        projectName={state.projectName}
        projectDesc={state.projectDesc}
        canvasWidth={detail.w}
        x={DESIGN_TOKENS.padding.outer}
        yAbsolute={TEXT_Y}
      />
    </div>
  )
}
