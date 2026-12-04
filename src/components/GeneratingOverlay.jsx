import { useEffect, useState } from 'react'
import { CHEOUMI } from '../constants/images'

// 기다리는 동안 몇 초마다 바꿔 보여 줄 안내. 마지막 문구에서 멈춘다
const STEPS = [
  '가는 곳을 살펴보고 있어요',
  '힘들어하는 장면을 미리 알려 줄 문장을 고르고 있어요',
  '한 쪽씩 문장을 다듬고 있어요',
  '거의 다 됐어요. 조금만 기다려 주세요',
]
const STEP_MS = 7000

// S4 이야기 생성 중 화면 전체 로딩 (F-03: 생성 중에는 로딩 문구가 보이고 버튼을 다시 누를 수 없음)
export default function GeneratingOverlay() {
  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => setSeconds((value) => value + 1), 1000)
    return () => clearInterval(timer)
  }, [])

  const step = STEPS[Math.min(Math.floor((seconds * 1000) / STEP_MS), STEPS.length - 1)]

  return (
    <div className="generating">
      <div className="generating-card card">
        <img className="generating-cheoumi" src={CHEOUMI} alt="" />
        <div className="generating-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <h2>처음이가 그림책을 만들고 있어요</h2>
        {/* 안내 문구가 바뀔 때만 화면 읽기 프로그램이 읽는다 (초 단위 시간은 읽지 않음) */}
        <p role="status">{step}</p>
        <p className="sub-text">30초에서 1분쯤 걸려요 · {seconds}초 지났어요</p>
        <p className="sub-text">이 화면을 닫지 말고 기다려 주세요.</p>
      </div>
    </div>
  )
}
