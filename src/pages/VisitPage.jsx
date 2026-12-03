import { Link, useParams } from 'react-router'
import CheoumiBubble from '../components/CheoumiBubble'
import ChoiceGroup from '../components/ChoiceGroup'
import { FEELING } from '../constants/labels'

// S6 다녀온 뒤 기록
// TODO(F-05): 이야기 카드 조회, 입력 상태·검증(다녀온 날 기본값 오늘), 기록 저장, 로딩·에러
export default function VisitPage() {
  const { storyId } = useParams()

  return (
    <div className="columns columns-side-left">
      <aside className="stack">
        <section className="card">이야기 카드</section>
        <CheoumiBubble>오늘 정말 잘했어! 어땠는지 처음이에게 알려줘.</CheoumiBubble>
      </aside>

      <form className="card" onSubmit={(event) => event.preventDefault()}>
        <h1>다녀온 뒤 기록</h1>
        <p className="sub-text">남긴 기록은 다음 이야기를 만들 때 반영돼요.</p>
        <div className="field">
          <label htmlFor="visitedOn">다녀온 날</label>
          <input id="visitedOn" type="date" />
        </div>
        <ChoiceGroup label="오늘 어땠나요?" variant="box" options={FEELING} />
        <div className="field">
          <label htmlFor="wentWell">잘한 점</label>
          <textarea id="wentWell" rows={3} />
        </div>
        <div className="field">
          <label htmlFor="hardPoints">힘들었던 점</label>
          <textarea id="hardPoints" rows={3} />
        </div>
        <p className="sub-text">힘들었던 장면은 다음 이야기에서 더 자세히, 미리 알려줘요.</p>
        <div className="row">
          <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled>
            기록 저장하기
          </button>
          <Link to={`/stories/${storyId}`} className="btn btn-outline">
            그림책으로
          </Link>
        </div>
      </form>
    </div>
  )
}
