import { DESIGN_TOKENS } from '@/lib/canvas'

interface IphoneMockupProps {
  dataUrl: string | null
  opacity?: number
}

const T = DESIGN_TOKENS.mockup.iphone

export default function IphoneMockup({ dataUrl, opacity = 1 }: IphoneMockupProps) {
  return (
    <div style={{ filter: 'drop-shadow(0 24px 60px rgba(0,0,0,0.8))', opacity }}>
      <svg
        viewBox={T.viewBox}
        xmlns="http://www.w3.org/2000/svg"
        style={{ width: '100%', height: '100%', display: 'block' }}
      >
        <defs>
          <clipPath id="iphone-screen-clip">
            <rect
              x={T.screenX}
              y={T.screenY}
              width={T.screenW}
              height={T.screenH}
              rx={T.screenRx}
            />
          </clipPath>
        </defs>

        {/* 기기 몸체 */}
        <rect x={0} y={0} width={290} height={628} rx={48} fill="#1c1c1e" />

        {/* 스크린 콘텐츠 */}
        {dataUrl ? (
          <image
            href={dataUrl}
            x={T.screenX}
            y={T.screenY}
            width={T.screenW}
            height={T.screenH}
            preserveAspectRatio="xMidYMid slice"
            clipPath="url(#iphone-screen-clip)"
          />
        ) : (
          <rect
            x={T.screenX}
            y={T.screenY}
            width={T.screenW}
            height={T.screenH}
            rx={T.screenRx}
            fill={DESIGN_TOKENS.placeholder.screenFill}
          />
        )}

        {/* Dynamic Island */}
        <rect x={89} y={18} width={112} height={26} rx={13} fill="#000000" />

        {/* 버튼: 전원 (우) */}
        <rect x={286} y={170} width={7} height={80} rx={3.5} fill="#2c2c2e" />

        {/* 버튼: 볼륨업 (좌) */}
        <rect x={-3} y={130} width={6} height={40} rx={3} fill="#2c2c2e" />

        {/* 버튼: 볼륨다운 (좌) */}
        <rect x={-3} y={182} width={6} height={40} rx={3} fill="#2c2c2e" />

        {/* 무음 스위치 (좌) */}
        <rect x={-3} y={92} width={6} height={28} rx={3} fill="#2c2c2e" />

        {/* 홈 인디케이터 */}
        <rect x={115} y={606} width={60} height={5} rx={2.5} fill="#ffffff" opacity={0.35} />
      </svg>
    </div>
  )
}
