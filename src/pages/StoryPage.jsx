import { Link, useParams } from 'react-router'
import CheoumiBubble from '../components/CheoumiBubble'
import ReadAloudButton from '../components/ReadAloudButton'
import { DRAWING } from '../constants/images'

// S5 그림책 보기
// TODO(F-04): 이야기 조회, 쪽 넘기기·썸네일, 그림 진행 조회, 고치기, 이 쪽 빼기, 로딩·에러
export default function StoryPage() {
  const { storyId } = useParams()
  // TODO(F-04): 이야기 조회 후 현재 쪽의 본문(text)으로 바꾼다. 처음이 한마디는 읽지 않는다.
  const pageText = '그림책 문장'

  return (
    <div className="stack">
      <div className="row">
        <div>
          <Link to="/home">← 책장으로</Link>
          <h1>이야기 제목</h1>
        </div>
        <Link to={`/stories/${storyId}/visit`} className="btn btn-yellow">
          다녀왔어요, 기록하기
        </Link>
      </div>

      <div className="columns columns-story">
        <img className="scene" src={DRAWING} alt="" />
        <section className="card">
          <div className="row">
            <p>쪽 번호</p>
            <span className="badge">문장 유형</span>
          </div>
          <p className="story-text">{pageText}</p>
          <CheoumiBubble>처음이 한마디</CheoumiBubble>
          <div className="row">
            <ReadAloudButton text={pageText} />
            <button type="button" className="btn btn-outline btn-small" disabled>
              고치기
            </button>
            <button type="button" className="btn btn-outline btn-small btn-danger" disabled>
              이 쪽 빼기
            </button>
          </div>
          <div className="row">
            <button type="button" className="btn btn-outline" disabled>
              ← 이전 쪽
            </button>
            <button type="button" className="btn btn-primary" disabled>
              다음 쪽 →
            </button>
          </div>
        </section>
      </div>

      <nav className="thumbs" aria-label="쪽 목록">
        <button type="button" className="thumb" disabled>
          <img src={DRAWING} alt="" />
          1쪽
        </button>
      </nav>
    </div>
  )
}
