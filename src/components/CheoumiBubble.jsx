import { CHEOUMI } from '../constants/images'

// 처음이 말풍선
export default function CheoumiBubble({ children }) {
  return (
    <div className="bubble">
      <img src={CHEOUMI} alt="처음이" />
      <p>{children}</p>
    </div>
  )
}
