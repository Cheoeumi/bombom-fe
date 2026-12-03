import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router'
import { getHome } from '../api/home'
import { Empty, ErrorMessage, Loading } from '../components/Status'
import { toCallName } from '../constants/callName'
import { CHARACTER, COVER } from '../constants/images'
import { COMPANION, FEAR, VISIT_STATUS } from '../constants/labels'

// S2 홈 · 아이의 책장 (F-06)
export default function HomePage() {
  const [home, setHome] = useState(null)
  const [error, setError] = useState(null)

  const load = useCallback(
    () =>
      getHome().then((data) => {
        setHome(data)
        setError(null)
      }, setError),
    [],
  )

  useEffect(() => {
    load()
  }, [load])

  if (error) return <ErrorMessage message={error.message} onRetry={load} />
  // child가 null이면 ProtectedRoute가 먼저 /profile로 보낸다
  if (!home?.child) return <Loading />

  const { child, stories } = home
  const callName = toCallName(child.name)

  return (
    <div className="columns columns-side-left">
      <aside className="stack">
        <section className="card">
          <div className="row">
            <img className="child-avatar" src={CHARACTER[child.gender]} alt="" />
            <div style={{ marginRight: 'auto' }}>
              <h2>{callName}</h2>
              <p className="sub-text">{child.age}살</p>
            </div>
          </div>
          {child.likes && (
            <>
              <p className="sub-text">좋아하는 것</p>
              <div className="choices">
                <span className="badge badge-like">{child.likes}</span>
              </div>
            </>
          )}
          <p className="sub-text">힘들어하는 것</p>
          <div className="choices">
            {child.fears.map((fear) => (
              <span key={fear} className="badge">
                {FEAR[fear]}
              </span>
            ))}
          </div>
          <Link to="/profile" className="btn btn-outline">
            아이 정보 수정
          </Link>
        </section>
        <section className="card card-yellow">
          <h2>이번엔 어디에 처음 가나요?</h2>
          <p>가는 곳을 알려주면 처음이가 먼저 다녀와서 그림책으로 보여줘요.</p>
          <Link to="/stories/new" className="btn btn-primary">
            처음이에게 이야기 부탁하기
          </Link>
        </section>
      </aside>

      <section className="stack">
        <div className="row">
          <h1>{callName}의 책장</h1>
          <p className="sub-text">최신순 · 이야기 {stories.length}권</p>
        </div>
        {stories.length === 0 ? (
          <Empty message="처음 가는 곳을 알려 주면 그림책을 만들어 드려요" />
        ) : (
          <div className="story-grid">
            {stories.map((story) => (
              <Link key={story.id} to={`/stories/${story.id}`} className="card story-card">
                <img src={story.coverImageUrl ?? COVER[story.placeType]} alt="" />
                <h2>{story.title}</h2>
                {/* TODO(F-06): 날짜를 '12월 3일' 형식으로 표시 */}
                <p className="sub-text">
                  {story.createdAt} · {COMPANION[story.companion]}와 함께 · {story.pageCount}쪽
                </p>
                <span className={`badge badge-${story.visitStatus}`}>
                  {VISIT_STATUS[story.visitStatus]}
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
