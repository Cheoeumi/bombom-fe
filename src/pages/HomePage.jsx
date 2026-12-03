import { Link } from 'react-router'

// S2 홈 · 아이의 책장
// TODO(F-06): 아이 프로필 카드, 이야기 카드 목록(최신순), 로딩·빈 상태·에러
export default function HomePage() {
  return (
    <div className="columns columns-side-left">
      <aside className="stack">
        <section className="card">
          <h2>아이 프로필 카드</h2>
          <p className="sub-text">좋아하는 것</p>
          <p className="sub-text">힘들어하는 것</p>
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
        <h1>아이의 책장</h1>
        <div className="story-grid">
          <div className="card">이야기 카드</div>
        </div>
      </section>
    </div>
  )
}
