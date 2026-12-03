import { useState } from 'react'
import CheoumiBubble from '../components/CheoumiBubble'
import ChoiceGroup from '../components/ChoiceGroup'
import { COMPANION, PLACE_TYPE } from '../constants/labels'

// S4 새 이야기 (F-03)
// TODO(F-03)
// - GET /api/home의 child로 제목("OO이는 어디에 처음 가나요?")과 요약 패널(아이·미리 알려줄 것·견디는 방법) 채우기
// - 지난번 기록: 조회할 API가 스펙에 없음 → 백엔드와 정한 뒤 구현
// - 장소 사진(최대 3장): 긴 변 1024px, 1MB 이하로 줄여 업로드
// - 필수 값(가는 곳·함께 가는 사람·어떤 일로 가나요?)이 모두 있을 때만 생성 버튼 활성화
// - 생성 중 로딩 문구·중복 클릭 방지, 성공하면 /stories/:storyId로 이동, 실패하면 "다시 만들기"
export default function NewStoryPage() {
  const [form, setForm] = useState({
    placeType: '',
    companion: '',
    placeName: '',
    reason: '',
    placeNotes: '',
  })
  const change = (field) => (event) => setForm({ ...form, [field]: event.target.value })

  return (
    <form className="columns columns-side-right" onSubmit={(event) => event.preventDefault()}>
      <section className="card">
        <h1>어디에 처음 가나요?</h1>
        <p className="sub-text">가는 곳을 알려주면 처음이가 먼저 다녀와서 그림책으로 만들어요.</p>
        <ChoiceGroup
          label="가는 곳"
          variant="box"
          options={PLACE_TYPE}
          value={form.placeType}
          onSelect={(placeType) => setForm({ ...form, placeType })}
        />
        <ChoiceGroup
          label="이번에 함께 가는 사람"
          options={COMPANION}
          value={form.companion}
          onSelect={(companion) => setForm({ ...form, companion })}
        />
        <div className="field">
          <label htmlFor="placeName">장소 이름</label>
          <input
            id="placeName"
            maxLength={20}
            value={form.placeName}
            onChange={change('placeName')}
          />
        </div>
        <div className="field">
          <label htmlFor="reason">어떤 일로 가나요?</label>
          <input id="reason" maxLength={50} value={form.reason} onChange={change('reason')} />
        </div>
        <p className="sub-text">한 줄이면 충분해요. 그림책의 중심 장면이 돼요.</p>
        <div className="field">
          <label htmlFor="photos">장소 사진 (선택, 최대 3장)</label>
          <input id="photos" type="file" accept="image/jpeg,image/png" multiple disabled />
        </div>
        <p className="sub-text">사람 얼굴이 나오지 않은 장소 사진만 올려 주세요.</p>
        <div className="field">
          <label htmlFor="placeNotes">장소에 대해 아는 것</label>
          <textarea
            id="placeNotes"
            rows={4}
            maxLength={200}
            value={form.placeNotes}
            onChange={change('placeNotes')}
          />
        </div>
      </section>

      <aside className="stack">
        <section className="card">
          <h2>이렇게 반영해서 만들어요</h2>
          <div>
            <p className="sub-text">이번 상황</p>
            <p>{form.reason || '-'}</p>
          </div>
          <button type="submit" className="btn btn-primary" disabled>
            처음이에게 부탁하기
          </button>
          <p className="sub-text">30초에서 1분쯤 걸려요</p>
          <p className="sub-text">봄봄은 치료가 아닌 준비 보조 도구예요.</p>
        </section>
        <CheoumiBubble>{form.placeName || '처음 가는 곳'}에 먼저 다녀올게!</CheoumiBubble>
      </aside>
    </form>
  )
}
