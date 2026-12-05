import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { deletePage, getStory, updatePageText } from '../api/stories'
import CheoumiBubble from '../components/CheoumiBubble'
import DrawingScene from '../components/DrawingScene'
import ReadAloudButton from '../components/ReadAloudButton'
import { Empty, ErrorMessage, Loading } from '../components/Status'
import { DRAWING } from '../constants/images'
import { SENTENCE_TYPE } from '../constants/labels'

// 그림 진행 조회 간격 (CLAUDE.md 6장, 스펙 F-04)
const POLL_INTERVAL_MS = 2000

// 다시 불러와도 결과가 같은 에러(남의 이야기, 없는 이야기, 잘못된 주소)에는 "다시 시도"를 두지 않는다
const canRetry = (error) => ![400, 403, 404].includes(error.status)

// S5 그림책 보기 (F-04)
export default function StoryPage() {
  const { storyId } = useParams()
  // 다른 이야기로 바뀌면 쪽 위치·편집 중 문장·그림 진행 조회를 처음부터 다시 시작한다
  return <StoryBook key={storyId} storyId={storyId} />
}

function StoryBook({ storyId }) {
  const [story, setStory] = useState(null)
  const [loadError, setLoadError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [pollError, setPollError] = useState(null)
  const [index, setIndex] = useState(0)
  const [draft, setDraft] = useState(null) // 고치는 중인 문장. 고치는 중이 아니면 null
  const [editError, setEditError] = useState(null)
  const [actionError, setActionError] = useState(null)
  const [busy, setBusy] = useState(false)
  // 이어 읽기 중인지. 한 쪽을 다 읽으면 잠깐 쉬고 다음 쪽으로 넘겨 이어 읽는다
  const [reading, setReading] = useState(false)
  const advanceTimer = useRef(null)

  // 화면을 떠나면 다음 쪽으로 넘기려던 예약을 지운다
  useEffect(() => () => clearTimeout(advanceTimer.current), [])

  // 처음 불러오기 ("다시 시도"를 누르면 reloadKey가 바뀌어 다시 부른다)
  useEffect(() => {
    let ignore = false
    getStory(storyId).then(
      (data) => {
        if (!ignore) setStory(data)
      },
      (error) => {
        if (!ignore) setLoadError(error)
      },
    )
    return () => {
      ignore = true
    }
  }, [storyId, reloadKey])

  // 그림 진행 조회: PENDING인 쪽이 있을 때만, 앞 응답을 받은 뒤 2초 뒤에 다음 요청을 예약한다.
  // 이야기가 바뀌거나(고치기·빼기 응답 포함) 화면을 떠나면 예약과 늦게 온 응답을 모두 버린다.
  // 고치는 중인 문장은 draft에 따로 있으므로 조회 응답이 입력을 덮어쓰지 않는다.
  const hasPending = story?.pages.some((page) => page.imageStatus === 'PENDING') ?? false
  useEffect(() => {
    if (!hasPending || pollError) return undefined
    let ignore = false
    const timer = setTimeout(() => {
      getStory(storyId).then(
        (data) => {
          if (!ignore) setStory(data)
        },
        (error) => {
          if (!ignore) setPollError(error)
        },
      )
    }, POLL_INTERVAL_MS)
    return () => {
      ignore = true
      clearTimeout(timer)
    }
  }, [storyId, story, hasPending, pollError])

  const retryLoad = () => {
    setLoadError(null)
    setReloadKey((key) => key + 1)
  }

  if (loadError) {
    return (
      <div className="stack">
        <BackLink />
        <ErrorMessage
          message={loadError.message}
          onRetry={canRetry(loadError) ? retryLoad : undefined}
        />
      </div>
    )
  }
  if (!story) return <Loading message="그림책을 불러오고 있어요" />

  const { pages } = story
  if (pages.length === 0) {
    return (
      <div className="stack">
        <BackLink />
        <Empty message="그림책에 보여 줄 쪽이 없어요." />
      </div>
    )
  }

  const current = Math.min(index, pages.length - 1)
  const page = pages[current]
  const editing = draft !== null
  const locked = editing || busy
  const textError = editError?.fieldErrors?.find((error) => error.field === 'text')?.message

  // 이어 읽기를 그만둔다 (직접 쪽을 넘기거나, 멈추거나, 고치기·빼기를 누를 때)
  const stopReading = () => {
    clearTimeout(advanceTimer.current)
    setReading(false)
  }

  // 직접 쪽을 넘기면 읽기를 멈춘다 (F-07)
  const goTo = (nextIndex) => {
    stopReading()
    setIndex(nextIndex)
  }

  // 한 쪽을 다 읽었을 때: 다음 쪽이 있으면 1초 쉬고 넘겨 이어 읽고, 마지막 쪽이면 멈춘다
  const handleReadFinish = () => {
    if (current >= pages.length - 1) {
      setReading(false)
      return
    }
    clearTimeout(advanceTimer.current)
    advanceTimer.current = setTimeout(() => setIndex(current + 1), 1000)
  }

  const startEdit = () => {
    stopReading()
    setDraft(page.text)
    setEditError(null)
    setActionError(null)
  }

  const cancelEdit = () => {
    setDraft(null)
    setEditError(null)
  }

  const saveEdit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setEditError(null)
    try {
      const saved = await updatePageText(storyId, page.pageNo, draft)
      // 고친 쪽의 문장만 바꾼다. 장면 그림은 그대로 둔다
      setStory((prev) => ({
        ...prev,
        pages: prev.pages.map((item) =>
          item.pageNo === saved.pageNo ? { ...item, text: saved.text } : item,
        ),
      }))
      setDraft(null)
    } catch (error) {
      setEditError(error)
    } finally {
      setBusy(false)
    }
  }

  const removePage = async () => {
    stopReading()
    if (!window.confirm(`${current + 1}쪽을 그림책에서 뺄까요?`)) return
    setBusy(true)
    setActionError(null)
    try {
      const next = await deletePage(storyId, page.pageNo)
      // 응답은 번호가 당겨진 이야기 전체. 보던 자리는 남은 쪽 범위 안으로 맞춘다
      setStory(next)
      setIndex(Math.max(0, Math.min(current, next.pages.length - 1)))
    } catch (error) {
      setActionError(error.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="stack">
      <div className="row">
        <div>
          <BackLink />
          <h1>{story.title}</h1>
        </div>
        <Link to={`/stories/${storyId}/visit`} className="btn btn-yellow">
          다녀왔어요, 기록하기
        </Link>
      </div>

      {hasPending && (
        <p className="drawing-progress">
          <Dots />
          장면 그림 {pages.filter((item) => item.imageStatus === 'DONE').length} / {pages.length}쪽
          완성
        </p>
      )}

      {pollError && (
        <div className="row" role="alert">
          <p className="error-text">{pollError.message}</p>
          <button
            type="button"
            className="btn btn-outline btn-small"
            onClick={() => setPollError(null)}
          >
            다시 시도
          </button>
        </div>
      )}

      <div className="columns columns-story">
        {/* 쪽 썸네일을 그림 바로 아래에 둔다. 문장 카드가 길어져도 그림과 썸네일 사이가 벌어지지 않는다 */}
        <div className="story-scene">
          <figure className="scene-frame">
            {/* 그리는 중이면 붓을 흔드는 처음이, 완성되면 장면 그림, 실패하면 문구 없이 기본 그림 */}
            {page.imageStatus === 'PENDING' ? (
              <DrawingScene />
            ) : (
              <SceneImage className="scene" page={page} alt={`${current + 1}쪽 장면 그림`} />
            )}
          </figure>

          <nav className="thumbs" aria-label="쪽 목록">
            {pages.map((item, i) => (
              <button
                key={item.pageNo}
                type="button"
                className="thumb"
                aria-current={i === current ? 'page' : undefined}
                onClick={() => goTo(i)}
                disabled={locked}
              >
                <span className="thumb-image">
                  <SceneImage page={item} alt="" />
                  {item.imageStatus === 'PENDING' && <span className="thumb-badge">그리는 중</span>}
                </span>
                {i + 1}쪽
              </button>
            ))}
          </nav>
        </div>

        <section className="card" aria-label="문장 카드">
          <div className="row">
            <p>
              {current + 1} / {pages.length}쪽
            </p>
            <span className="badge">{SENTENCE_TYPE[page.sentenceType] ?? page.sentenceType}</span>
          </div>

          {editing ? (
            <form className="field" onSubmit={saveEdit}>
              <label htmlFor="page-text">문장 고치기</label>
              <textarea
                id="page-text"
                className="story-text"
                rows={4}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                aria-invalid={textError ? true : undefined}
                aria-describedby={editError ? 'page-text-error' : undefined}
              />
              {editError && (
                <p id="page-text-error" className="error-text" role="alert">
                  {textError ?? editError.message}
                </p>
              )}
              <div className="row">
                <button type="submit" className="btn btn-primary btn-small" disabled={busy}>
                  저장
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-small"
                  onClick={cancelEdit}
                  disabled={busy}
                >
                  취소
                </button>
              </div>
            </form>
          ) : (
            <p className="story-text">{page.text}</p>
          )}

          <CheoumiBubble>{page.guideLine}</CheoumiBubble>

          <div className="row">
            {/* F-07 읽어주기: 본문 문장만 읽고 처음이 한마디는 읽지 않는다 */}
            {/* 쪽마다 새로 만들어, 두 쪽의 문장이 같아도 쪽을 넘기면 읽기가 멈추게 한다 */}
            {/* 이어 읽기 중이면 새 쪽의 버튼이 바로 읽기 시작하고, 다 읽으면 다음 쪽으로 넘긴다 */}
            <ReadAloudButton
              key={page.pageNo}
              text={page.text}
              autoStart={reading && !locked}
              onStart={() => setReading(true)}
              onStop={stopReading}
              onFinish={handleReadFinish}
            />
            <button
              type="button"
              className="btn btn-outline btn-small"
              onClick={startEdit}
              disabled={locked}
            >
              고치기
            </button>
            <button
              type="button"
              className="btn btn-outline btn-small btn-danger"
              onClick={removePage}
              disabled={locked || pages.length === 1}
              title={pages.length === 1 ? '마지막 1쪽은 뺄 수 없어요' : undefined}
            >
              이 쪽 빼기
            </button>
          </div>
          {actionError && (
            <p className="error-text" role="alert">
              {actionError}
            </p>
          )}

          <div className="row">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => goTo(current - 1)}
              disabled={locked || current === 0}
            >
              ← 이전 쪽
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => goTo(current + 1)}
              disabled={locked || current === pages.length - 1}
            >
              다음 쪽 →
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}

// 진행 중 표시용 노란 점 3개 (움직임 줄이기 설정이면 멈춤)
function Dots() {
  return (
    <span className="dots" aria-hidden="true">
      <span />
      <span />
      <span />
    </span>
  )
}

function BackLink() {
  return <Link to="/home">← 책장으로</Link>
}

// 장면 그림. 완성(DONE)된 쪽만 서버 그림을 쓰고, 준비 중·실패·불러오기 실패면 기본 일러스트를 쓴다
function SceneImage({ page, className, alt }) {
  const [brokenUrl, setBrokenUrl] = useState(null)
  const ready = page.imageStatus === 'DONE' && page.imageUrl && page.imageUrl !== brokenUrl

  return (
    <img
      className={className}
      src={ready ? page.imageUrl : DRAWING}
      alt={ready ? alt : ''}
      onError={ready ? () => setBrokenUrl(page.imageUrl) : undefined}
    />
  )
}
