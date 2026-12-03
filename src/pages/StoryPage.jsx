import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { getStory } from '../api/stories'
import CheoumiBubble from '../components/CheoumiBubble'
import { ErrorMessage, Loading } from '../components/Status'
import { DRAWING } from '../constants/images'
import { SENTENCE_TYPE } from '../constants/labels'

// S5 그림책 보기 (F-04, F-07)
// TODO(F-04)
// - imageStatus가 PENDING인 쪽이 있을 때만 2초 간격으로 다시 조회, 끝나거나 화면을 떠나면 멈춤
// - 고치기(본문 문장만, PATCH), 이 쪽 빼기(확인 후 DELETE)
// TODO(F-07)
// - 읽어주기: speechSynthesis, ko-KR, 속도 0.9, 본문만. 다시 누르거나 쪽을 넘기면 멈춤
export default function StoryPage() {
  const { storyId } = useParams()
  const [story, setStory] = useState(null)
  const [error, setError] = useState(null)
  const [index, setIndex] = useState(0)

  const load = useCallback(
    () =>
      getStory(storyId).then((data) => {
        setStory(data)
        setError(null)
      }, setError),
    [storyId],
  )

  useEffect(() => {
    load()
  }, [load])

  if (error) return <ErrorMessage message={error.message} onRetry={load} />
  if (!story) return <Loading />

  const { pages } = story
  const page = pages[index]

  return (
    <div className="stack">
      <div className="row">
        <div>
          <Link to="/home">← 책장으로</Link>
          <h1>{story.title}</h1>
        </div>
        <Link to={`/stories/${storyId}/visit`} className="btn btn-yellow">
          다녀왔어요, 기록하기
        </Link>
      </div>

      <div className="columns columns-story">
        <div>
          <img className="scene" src={page.imageUrl ?? DRAWING} alt="" />
          {page.imageStatus === 'PENDING' && <p className="sub-text">처음이가 그리고 있어요</p>}
        </div>
        <section className="card">
          <div className="row">
            <p>
              {page.pageNo} / {pages.length}쪽
            </p>
            <span className="badge">{SENTENCE_TYPE[page.sentenceType]}</span>
          </div>
          <p className="story-text">{page.text}</p>
          <CheoumiBubble>{page.guideLine}</CheoumiBubble>
          <div className="row">
            <button type="button" className="btn btn-outline btn-small" disabled>
              읽어주기
            </button>
            <button type="button" className="btn btn-outline btn-small" disabled>
              고치기
            </button>
            <button type="button" className="btn btn-outline btn-small btn-danger" disabled>
              이 쪽 빼기
            </button>
          </div>
          <div className="row">
            <button
              type="button"
              className="btn btn-outline"
              disabled={index === 0}
              onClick={() => setIndex(index - 1)}
            >
              ← 이전 쪽
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={index === pages.length - 1}
              onClick={() => setIndex(index + 1)}
            >
              다음 쪽 →
            </button>
          </div>
        </section>
      </div>

      <nav className="thumbs" aria-label="쪽 목록">
        {pages.map(({ pageNo, imageUrl }, i) => (
          <button
            key={pageNo}
            type="button"
            className="thumb"
            aria-current={i === index ? 'page' : undefined}
            onClick={() => setIndex(i)}
          >
            <img src={imageUrl ?? DRAWING} alt="" />
            {pageNo}쪽
          </button>
        ))}
      </nav>
    </div>
  )
}
