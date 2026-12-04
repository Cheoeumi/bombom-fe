import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { getStory } from '../api/stories'
import { createVisit } from '../api/visits'
import CheoumiBubble from '../components/CheoumiBubble'
import ChoiceGroup from '../components/ChoiceGroup'
import { ErrorMessage, Loading } from '../components/Status'
import { DRAWING } from '../constants/images'
import { COMPANION, FEELING } from '../constants/labels'

// S6 다녀온 뒤 기록 (F-05)
// 입력: 다녀온 날(기본 오늘), 오늘 어땠나요?(필수, 3단계), 잘한 점·다음에 더 알려 줄 것(선택, 200자 이내)

const MAX_LENGTH = 200

// 서버 시간대(Asia/Seoul) 기준 오늘 날짜 YYYY-MM-DD
const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' })

// 1쪽 그림이 완성됐으면 그 그림, 아니면 준비 중 그림
const coverOf = (story) => {
  const first = story.pages?.[0]
  return first?.imageStatus === 'DONE' && first.imageUrl ? first.imageUrl : DRAWING
}

export default function VisitPage() {
  const { storyId } = useParams()
  const navigate = useNavigate()

  const [story, setStory] = useState(null)
  const [loadError, setLoadError] = useState(null)

  const [visitedOn, setVisitedOn] = useState(today)
  const [feeling, setFeeling] = useState('')
  const [wentWell, setWentWell] = useState('')
  const [hardPoints, setHardPoints] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  // 상태는 응답을 받은 뒤에만 바꾼다
  const loadStory = useCallback(
    () =>
      getStory(storyId).then(
        (data) => {
          setStory(data)
          setLoadError(null)
        },
        (error) => setLoadError(error),
      ),
    [storyId],
  )

  useEffect(() => {
    loadStory()
  }, [loadStory])

  const retryLoad = () => {
    setLoadError(null)
    loadStory()
  }

  const canSubmit = Boolean(visitedOn && feeling) && !submitting

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!canSubmit) return
    setSubmitError('')
    setSubmitting(true)
    try {
      await createVisit(storyId, {
        visitedOn,
        feeling,
        wentWell: wentWell.trim() || null,
        hardPoints: hardPoints.trim() || null,
      })
      // 홈의 이야기 카드가 '다녀왔어요'로 바뀐다
      navigate('/home')
    } catch (error) {
      setSubmitError(error.message)
      setSubmitting(false)
    }
  }

  return (
    <div className="columns columns-side-left">
      <aside className="stack">
        <StoryCard story={story} error={loadError} onRetry={retryLoad} />
        <CheoumiBubble>오늘 정말 잘했어! 어땠는지 처음이에게 알려줘.</CheoumiBubble>
      </aside>

      <form className="card" onSubmit={handleSubmit}>
        <h1>다녀온 뒤 기록</h1>
        <p className="sub-text">남긴 기록은 다음 이야기를 만들 때 반영돼요.</p>
        <div className="field">
          <label htmlFor="visitedOn">다녀온 날</label>
          <input
            id="visitedOn"
            type="date"
            required
            max={today()}
            value={visitedOn}
            onChange={(event) => setVisitedOn(event.target.value)}
          />
        </div>
        <ChoiceGroup
          label="오늘 어땠나요?"
          variant="box"
          options={FEELING}
          value={feeling}
          onSelect={setFeeling}
        />
        <TextField
          id="wentWell"
          label="잘한 점"
          value={wentWell}
          onChange={setWentWell}
          placeholder="예: 대기실에서 지하철 책을 보며 잘 기다렸어요."
        />
        <TextField
          id="hardPoints"
          label="다음에 더 알려 줄 것"
          value={hardPoints}
          onChange={setHardPoints}
          placeholder="예: 드릴 소리가 나면 귀를 막고 싶어 했어요."
        />
        <p className="sub-text">적어 준 장면은 다음 이야기에서 더 먼저, 더 자세히 알려 줘요.</p>
        {submitError && (
          <p className="error-text" role="alert">
            {submitError}
          </p>
        )}
        <div className="row">
          <button
            type="submit"
            className="btn btn-primary"
            style={{ flex: 1 }}
            disabled={!canSubmit}
          >
            {submitting ? '저장하고 있어요' : '기록 저장하기'}
          </button>
          {/* 저장하지 않고 그림책으로 돌아간다 */}
          <Link to={`/stories/${storyId}`} className="btn btn-outline">
            그림책으로
          </Link>
        </div>
      </form>
    </div>
  )
}

// 왼쪽 이야기 카드: 로딩 · 에러 · 이야기
function StoryCard({ story, error, onRetry }) {
  if (error) {
    return (
      <section className="card">
        <ErrorMessage message={error.message} onRetry={onRetry} />
      </section>
    )
  }
  if (!story) {
    return (
      <section className="card">
        <Loading message="이야기를 불러오고 있어요" />
      </section>
    )
  }
  return (
    <section className="card story-card">
      <img src={coverOf(story)} alt="" />
      <h2>{story.title}</h2>
      <p className="sub-text">
        {[story.placeName, story.companion && `${COMPANION[story.companion]}와 함께`]
          .filter(Boolean)
          .join(' · ')}
      </p>
    </section>
  )
}

// 200자 제한 입력과 글자 수
function TextField({ id, label, value, onChange, placeholder }) {
  return (
    <div className="field">
      <label htmlFor={id}>
        {label} <span className="sub-text">(선택)</span>
      </label>
      <textarea
        id={id}
        rows={3}
        maxLength={MAX_LENGTH}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      <p className="sub-text">
        {value.length} / {MAX_LENGTH}자
      </p>
    </div>
  )
}
