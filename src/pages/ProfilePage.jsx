import { useState } from 'react'
import CheoumiBubble from '../components/CheoumiBubble'
import ChoiceGroup from '../components/ChoiceGroup'
import { toCallName } from '../constants/callName'
import { CHARACTER } from '../constants/images'
import { FEAR, GENDER } from '../constants/labels'

// S3 아이 프로필 (F-02)
// TODO(F-02)
// - GET /api/home의 child가 있으면 입력 칸을 채우고 수정 모드(PUT), 없으면 등록 모드(POST)
// - 이름·나이(1~18)·성별·힘들어하는 것(1개 이상)이 모두 있을 때만 저장 버튼 활성화
// - 저장 후 useAuth()의 checkAuth()를 부르고 /home으로 이동 (안 부르면 /profile로 되돌아온다)
// - 취소 버튼 동작, 로딩·에러 상태
export default function ProfilePage() {
  const [form, setForm] = useState({ name: '', age: '', gender: '', likes: '', fears: [] })
  const change = (field) => (event) => setForm({ ...form, [field]: event.target.value })

  const toggleFear = (code) =>
    setForm({
      ...form,
      fears: form.fears.includes(code)
        ? form.fears.filter((fear) => fear !== code)
        : [...form.fears, code],
    })

  return (
    <div className="columns columns-side-right">
      <form className="card" onSubmit={(event) => event.preventDefault()}>
        <h1>우리 아이 알려주기</h1>
        <p className="sub-text">그림책 문장과 장면을 아이에게 맞추는 데 써요.</p>
        <div className="field">
          <label htmlFor="name">부르는 이름</label>
          <input id="name" maxLength={10} value={form.name} onChange={change('name')} />
        </div>
        <div className="field">
          <label htmlFor="age">나이</label>
          <input
            id="age"
            type="number"
            min={1}
            max={18}
            value={form.age}
            onChange={change('age')}
          />
        </div>
        <ChoiceGroup
          label="성별"
          variant="box"
          options={GENDER}
          value={form.gender}
          onSelect={(gender) => setForm({ ...form, gender })}
        />
        <p className="sub-text">그림책 속 아이 모습을 정하는 데 써요.</p>
        <div className="field">
          <label htmlFor="likes">좋아하는 것</label>
          <input id="likes" maxLength={50} value={form.likes} onChange={change('likes')} />
        </div>
        <p className="sub-text">힘든 순간을 견디는 방법으로 그림책에 넣어요.</p>
        <ChoiceGroup
          label="힘들어하는 것 (여러 개 고를 수 있어요)"
          options={FEAR}
          value={form.fears}
          onSelect={toggleFear}
        />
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
          {form.gender && (
            <img
              className="character-preview"
              src={CHARACTER[form.gender]}
              alt={GENDER[form.gender]}
            />
          )}
          {form.name && <p>{toCallName(form.name)}가 주인공이에요.</p>}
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
