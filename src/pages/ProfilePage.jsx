import CheoumiBubble from '../components/CheoumiBubble'
import ChoiceGroup from '../components/ChoiceGroup'
import { FEAR, GENDER } from '../constants/labels'

// S3 아이 프로필
// TODO(F-02): 입력 상태·검증, 조회·등록·수정, 캐릭터 미리보기, 취소, 로딩·에러
// 저장 후에는 useAuth()의 checkAuth()를 불러야 /home으로 갈 수 있다
export default function ProfilePage() {
  return (
    <div className="columns columns-side-right">
      <form className="card" onSubmit={(event) => event.preventDefault()}>
        <h1>우리 아이 알려주기</h1>
        <p className="sub-text">그림책 문장과 장면을 아이에게 맞추는 데 써요.</p>
        <div className="field">
          <label htmlFor="name">부르는 이름</label>
          <input id="name" />
        </div>
        <div className="field">
          <label htmlFor="age">나이</label>
          <input id="age" type="number" />
        </div>
        <ChoiceGroup label="성별" variant="box" options={GENDER} />
        <p className="sub-text">그림책 속 아이 모습을 정하는 데 써요.</p>
        <div className="field">
          <label htmlFor="likes">좋아하는 것</label>
          <input id="likes" />
        </div>
        <p className="sub-text">힘든 순간을 견디는 방법으로 그림책에 넣어요.</p>
        <ChoiceGroup label="힘들어하는 것 (여러 개 고를 수 있어요)" options={FEAR} />
        <div className="row">
          <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled>
            저장하기
          </button>
          <button type="button" className="btn btn-outline" disabled>
            취소
          </button>
        </div>
      </form>

      <aside className="stack">
        <section className="card card-sky">
          <h2>그림책에 이렇게 나와요</h2>
          <CheoumiBubble>처음이는 옆에서 길을 알려줘요</CheoumiBubble>
        </section>
        <section className="card">
          <h2>아이 정보는 이렇게 지켜요</h2>
          <p className="sub-text">
            실명 대신 부르는 이름만, 아이 사진 대신 캐릭터로 그려요. 진단명은 묻지 않아요.
          </p>
        </section>
      </aside>
    </div>
  )
}
