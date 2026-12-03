import CheoumiBubble from '../components/CheoumiBubble'
import ChoiceGroup from '../components/ChoiceGroup'
import { COMPANION, PLACE_TYPE } from '../constants/labels'

// S4 새 이야기
// TODO(F-03): 입력 상태·검증, 요약 패널, 장소 사진 업로드, 이야기 생성, 로딩·에러
export default function NewStoryPage() {
  return (
    <form className="columns columns-side-right" onSubmit={(event) => event.preventDefault()}>
      <section className="card">
        <h1>어디에 처음 가나요?</h1>
        <p className="sub-text">가는 곳을 알려주면 처음이가 먼저 다녀와서 그림책으로 만들어요.</p>
        <ChoiceGroup label="가는 곳" variant="box" options={PLACE_TYPE} />
        <ChoiceGroup label="이번에 함께 가는 사람" options={COMPANION} />
        <div className="field">
          <label htmlFor="placeName">장소 이름</label>
          <input id="placeName" />
        </div>
        <div className="field">
          <label htmlFor="reason">어떤 일로 가나요?</label>
          <input id="reason" />
        </div>
        <p className="sub-text">한 줄이면 충분해요. 그림책의 중심 장면이 돼요.</p>
        <div className="field">
          <label htmlFor="photos">장소 사진 (선택, 최대 3장)</label>
          <input id="photos" type="file" disabled />
        </div>
        <p className="sub-text">사람 얼굴이 나오지 않은 장소 사진만 올려 주세요.</p>
        <div className="field">
          <label htmlFor="placeNotes">장소에 대해 아는 것</label>
          <textarea id="placeNotes" rows={4} />
        </div>
      </section>

      <aside className="stack">
        <section className="card">
          <h2>이렇게 반영해서 만들어요</h2>
          <p className="sub-text">아이</p>
          <p className="sub-text">이번 상황</p>
          <p className="sub-text">미리 알려줄 것</p>
          <p className="sub-text">견디는 방법</p>
          <p className="sub-text">지난번 기록</p>
          <button type="submit" className="btn btn-primary" disabled>
            처음이에게 부탁하기
          </button>
          <p className="sub-text">30초에서 1분쯤 걸려요</p>
          <p className="sub-text">봄봄은 치료가 아닌 준비 보조 도구예요.</p>
        </section>
        <CheoumiBubble>처음이 말풍선</CheoumiBubble>
      </aside>
    </form>
  )
}
