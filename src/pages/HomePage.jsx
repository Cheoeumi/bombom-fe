import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router'
import { getHome } from '../api/home'
import { Empty, ErrorMessage, Loading } from '../components/Status'
import { CHARACTER, COVER } from '../constants/images'
import { COMPANION, FEAR, PLACE_TYPE, VISIT_STATUS } from '../constants/labels'

const EMPTY_MESSAGE = '처음 가는 곳을 알려 주면 그림책을 만들어 드려요'

// 이름 받침에 따라 '이'를 붙이거나 뺀다 (스펙 3장 이야기 제목 규칙과 같음). 서준 → 서준이, 하나 → 하나
function callName(name) {
  const last = name.charCodeAt(name.length - 1)
  const isHangul = last >= 0xac00 && last <= 0xd7a3
  return isHangul && (last - 0xac00) % 28 !== 0 ? `${name}이` : name
}

// S2 홈 · 아이의 책장 (F-06)
export default function HomePage() {
  const [home, setHome] = useState(null)
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let ignore = false
    getHome().then(
      (data) => {
        if (!ignore) setHome(data)
      },
      (err) => {
        if (!ignore) setError(err)
      },
    )
    return () => {
      ignore = true
    }
  }, [reloadKey])

  const retry = () => {
    setError(null)
    setHome(null)
    setReloadKey((key) => key + 1)
  }

  // AUTH_REQUIRED는 client.js가 AuthProvider에 알려 로그아웃 상태가 되고, 여기서도 바로 /로 보낸다
  if (error?.code === 'AUTH_REQUIRED') return <Navigate to="/" replace />
  if (error) return <ErrorMessage message={error.message} onRetry={retry} />
  if (!home) return <Loading />
  // 아이 프로필이 없으면 홈에서 아이 등록을 안내한다 (스펙 2장)
  if (!home.child) return <NoChildHome />

  const { child, stories } = home

  return (
    <div className="columns columns-side-left">
      <aside className="stack">
        <ChildCard child={child} />
        <section className="card card-yellow">
          <h2>이번엔 어디에 처음 가나요?</h2>
          <p>가는 곳을 알려주면 처음이가 먼저 다녀와서 그림책으로 보여줘요.</p>
          <Link to="/stories/new" className="btn btn-primary">
            처음이에게 이야기 부탁하기
          </Link>
        </section>
      </aside>

      <section className="stack">
        <h1>{callName(child.name)}의 책장</h1>
        {stories.length === 0 ? (
          <Empty message={EMPTY_MESSAGE} />
        ) : (
          <ul className="story-grid">
            {stories.map((story) => (
              <li key={story.id}>
                <StoryCard story={story} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

// 아이 프로필이 아직 없을 때의 홈: 아이 등록 안내 + 빈 책장
function NoChildHome() {
  return (
    <div className="columns columns-side-left">
      <aside className="stack">
        <section className="card card-yellow">
          <h2>우리 아이를 먼저 알려 주세요</h2>
          <p>부르는 이름, 나이, 미리 알려 줄 것을 등록하면 처음이가 아이에게 맞춘 그림책을 만들어요.</p>
          <Link to="/profile" className="btn btn-primary">
            아이 등록하기
          </Link>
        </section>
      </aside>

      <section className="stack">
        <h1>아이의 책장</h1>
        <Empty message="아이를 등록하면 처음 가는 곳 그림책을 만들 수 있어요" />
      </section>
    </div>
  )
}

function ChildCard({ child }) {
  return (
    <section className="card">
      <div className="child-head">
        <img className="child-avatar" src={CHARACTER[child.gender]} alt="" />
        <div>
          <h2 className="child-name">{child.name}</h2>
          <p className="sub-text">{child.age}살</p>
        </div>
      </div>
      {child.likes && (
        <div className="child-info">
          <p className="sub-text">좋아하는 것</p>
          <p>{child.likes}</p>
        </div>
      )}
      <div className="child-info">
        <p className="sub-text">미리 알려 줄 것</p>
        <ul className="choices">
          {child.fears.map((fear) => (
            <li key={fear} className="badge">
              {FEAR[fear]}
            </li>
          ))}
        </ul>
      </div>
      <Link to="/profile" className="btn btn-outline">
        아이 정보 수정
      </Link>
    </section>
  )
}

function StoryCard({ story }) {
  return (
    <Link to={`/stories/${story.id}`} className="card story-card">
      <StoryCover story={story} />
      <h2>{story.title}</h2>
      <p className="sub-text">
        {story.createdAt} · {COMPANION[story.companion]} · {story.pageCount}쪽
      </p>
      <span className={`badge badge-${story.visitStatus}`}>{VISIT_STATUS[story.visitStatus]}</span>
    </Link>
  )
}

// 표지: 1쪽 그림 → (없거나 못 불러오면) 장소별 기본 표지 → (그것도 없으면) 장소 이름 자리 표시
function StoryCover({ story }) {
  const sources = [story.coverImageUrl, COVER[story.placeType]].filter(Boolean)
  const [failed, setFailed] = useState(0)
  const src = sources[failed]

  if (!src) {
    return (
      <div className="story-cover-placeholder" aria-hidden="true">
        {PLACE_TYPE[story.placeType]}
      </div>
    )
  }
  return <img key={src} src={src} alt="" onError={() => setFailed((count) => count + 1)} />
}
