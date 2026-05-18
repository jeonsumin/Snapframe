import { DESIGN_TOKENS } from '@/lib/canvas'

interface ImacMockupProps {
  dataUrl: string | null
  opacity?: number
}

const T = DESIGN_TOKENS.mockup.imac

export default function ImacMockup({ dataUrl, opacity = 1 }: ImacMockupProps) {
  return (
    <div style={{ filter: 'drop-shadow(0 24px 48px rgba(0,0,0,0.7))', opacity }}>
      <svg
        viewBox={T.viewBox}
        xmlns="http://www.w3.org/2000/svg"
        style={{ width: '100%', height: '100%', display: 'block' }}
      >
        <defs>
          <clipPath id="imac-screen-clip">
            <rect
              x={T.screenX}
              y={T.screenY}
              width={T.screenW}
              height={T.screenH}
            />
          </clipPath>
        </defs>

        {/* 디스플레이 프레임 */}
        <rect x={0} y={0} width={860} height={530} rx={16} fill="#e8e8ed" />

        {/* 스크린 콘텐츠 */}
        {dataUrl ? (
          <image
            href={dataUrl}
            x={T.screenX}
            y={T.screenY}
            width={T.screenW}
            height={T.screenH}
            preserveAspectRatio="xMidYMid slice"
            clipPath="url(#imac-screen-clip)"
          />
        ) : (
          <rect
            x={T.screenX}
            y={T.screenY}
            width={T.screenW}
            height={T.screenH}
            fill={DESIGN_TOKENS.placeholder.screenFill}
          />
        )}

        {/* Apple 로고 (chin) */}
        <circle cx={430} cy={506} r={14} fill="#d1d1d6" />

        {/* 스탠드 넥 */}
        <rect x={390} y={530} width={80} height={70} rx={4} fill="#d1d1d6" />

        {/* 스탠드 베이스 */}
        <ellipse cx={430} cy={618} rx={150} ry={16} fill="#d1d1d6" />
      </svg>
    </div>
  )
}
