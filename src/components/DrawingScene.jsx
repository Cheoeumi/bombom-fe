import { CHEOUMI } from '../constants/images'

// 처음이 그림(700×760)을 놓는 위치와 크기. 붓은 처음이 오른손에서 흔든다
const SCALE = 0.52
const CHEOUMI_X = 250
const CHEOUMI_Y = 100
const HAND_X = CHEOUMI_X + 555 * SCALE
const HAND_Y = CHEOUMI_Y + 350 * SCALE
const TEXT_X = CHEOUMI_X + 350 * SCALE

// S5 장면 그림을 그리는 중(PENDING)일 때 보여 주는 움직이는 그림 (F-04).
// 처음이가 붓을 흔들며 스케치북에 그리고, 처음이 아래에 "그림을 그리는 중이에요"를 보여 준다.
// 붓은 처음이보다 먼저 그려 손잡이가 손 뒤로 지나가게 한다. 움직임 줄이기 설정이면 붓이 멈춘다 (global.css).
export default function DrawingScene() {
  return (
    <div className="scene drawing-scene" role="status">
      <svg viewBox="0 0 1024 649" preserveAspectRatio="xMidYMid meet">
        <g transform="rotate(4 745 315)">
          <rect
            x="610"
            y="140"
            width="270"
            height="330"
            rx="18"
            fill="#ffffff"
            stroke="#c9dcf2"
            strokeWidth="6"
          />
          <circle cx="815" cy="215" r="30" fill="#ffd84d" />
          <path d="M640 410 Q 700 330 770 390 T 880 380 L 880 460 L 640 460 Z" fill="#7fc386" />
          <path d="M690 320 L 735 280 L 780 320 L 780 375 L 690 375 Z" fill="#f59aa8" />
          <rect x="722" y="335" width="24" height="40" fill="#2f4a7a" />
          <path
            className="drawing-stroke"
            d="M655 240 q 25 -18 50 0 t 50 0"
            fill="none"
            stroke="#7db3e8"
            strokeWidth="12"
            strokeLinecap="round"
          />
        </g>

        <g transform={`translate(${HAND_X} ${HAND_Y})`}>
          <g className="drawing-brush">
            <g transform="rotate(-38)">
              <rect x="-70" y="-9" width="150" height="18" rx="9" fill="#d9a066" />
              <rect x="78" y="-11" width="34" height="22" rx="4" fill="#b8c4d6" />
              <path d="M110 -11 Q 150 -12 168 0 Q 150 12 110 11 Z" fill="#2f4a7a" />
              <path d="M140 -7 Q 158 -6 168 0 Q 158 6 140 7 Z" fill="#7db3e8" />
            </g>
          </g>
        </g>

        <image
          href={CHEOUMI}
          x={CHEOUMI_X}
          y={CHEOUMI_Y}
          width={700 * SCALE}
          height={760 * SCALE}
        />

        <text x={TEXT_X} y="560" textAnchor="middle" fill="#2f4a7a" fontSize="38" fontWeight="700">
          그림을 그리는 중이에요
        </text>
      </svg>
    </div>
  )
}
