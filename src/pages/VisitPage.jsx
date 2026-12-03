import { useState } from 'react'
import { Link, useParams } from 'react-router'
import CheoumiBubble from '../components/CheoumiBubble'
import ChoiceGroup from '../components/ChoiceGroup'
import { FEELING } from '../constants/labels'

// 오늘 날짜를 YYYY-MM-DD로 (브라우저 시간대 기준)
const today = () => new Date().toLocaleDateString('sv-SE')

// S6 다녀온 뒤 기록 (F-05)
// TODO(F-05)
// - GET /api/stories/{storyId}로 왼쪽 이야기 카드 채우기, 로딩·에러 상태
// - 오늘 어땠나요?를 골라야 저장 버튼 활성화, POST visits 후 이동
export default function VisitPage() {
  const { storyId } = useParams()
  const [form, setForm] = useState({
    visitedOn: today(),
    feeling: '',
    wentWell: '',
    hardPoints: '',
  })
  const change = (field) => (event) => setForm({ ...form, [field]: event.target.value })

  return (
    <div className="columns columns-side-left">
      <aside className="stack">
        <section className="card">
          <h2>이야기 카드</h2>
          <Link to={`/stories/${storyId}`} className="sub-text">
            그림책 다시 보기
          </Link>
        </section>
        <CheoumiBubble>오늘 정말 잘했어! 어땠는지 처음이에게 알려줘.</CheoumiBubble>
      </aside>

      <form className="card" onSubmit={(event) => event.preventDefault()}>
        <h1>다녀온 뒤 기록</h1>
        <p className="sub-text">남긴 기록은 다음 이야기를 만들 때 반영돼요.</p>
        <div className="field">
          <label htmlFor="visitedOn">다녀온 날</label>
          <input id="visitedOn" type="date" value={form.visitedOn} onChange={change('visitedOn')} />
        </div>
        <ChoiceGroup
          label="오늘 어땠나요?"
          variant="box"
          options={FEELING}
          value={form.feeling}
          onSelect={(feeling) => setForm({ ...form, feeling })}
        />
        <div className="field">
          <label htmlFor="wentWell">잘한 점</label>
          <textarea
            id="wentWell"
            rows={3}
            maxLength={200}
            value={form.wentWell}
            onChange={change('wentWell')}
          />
        </div>
        <div className="field">
          <label htmlFor="hardPoints">힘들었던 점</label>
          <textarea
            id="hardPoints"
            rows={3}
            maxLength={200}
            value={form.hardPoints}
            onChange={change('hardPoints')}
          />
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
