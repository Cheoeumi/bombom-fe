import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { createChild, updateChild } from '../api/children'
import { getHome } from '../api/home'
import { useAuth } from '../components/AuthContext'
import CheoumiBubble from '../components/CheoumiBubble'
import ChoiceGroup from '../components/ChoiceGroup'
import { ErrorMessage, Loading } from '../components/Status'
import { CHARACTER } from '../constants/images'
import { FEAR, GENDER } from '../constants/labels'

const EMPTY_FORM = { name: '', age: '', gender: '', likes: '', fears: [] }

// 이름 끝 글자에 받침이 있으면 '이'를 붙인다 (서준 → 서준이가, 하나 → 하나가)
const withSubject = (name) => {
  const code = name.charCodeAt(name.length - 1) - 0xac00
  const hasFinal = code >= 0 && code <= 11171 && code % 28 !== 0
  return `${name}${hasFinal ? '이가' : '가'}`
}

// 서버 fieldErrors의 field 값(예: name, fears[0])을 입력 이름으로 묶는다
const toFieldErrors = (fieldErrors = []) =>
  fieldErrors.reduce((result, { field, message }) => {
    const key = field.split(/[.[]/)[0]
    return result[key] ? result : { ...result, [key]: message }
  }, {})

function FieldError({ id, message }) {
  if (!message) return null
  return (
    <p id={id} className="error-text" role="alert">
      {message}
    </p>
  )
}

// S3 아이 프로필 (F-02). 아이가 없으면 등록(POST), 있으면 수정(PUT)
export default function ProfilePage() {
  const navigate = useNavigate()
  const { checkAuth } = useAuth()

  const [load, setLoad] = useState({ status: 'loading', error: null })
  const [reloadKey, setReloadKey] = useState(0)
  const [childId, setChildId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [brokenImage, setBrokenImage] = useState(null)

  // 별도 조회 API가 없어 GET /api/home의 child로 기존 정보를 불러온다
  useEffect(() => {
    let ignore = false
    getHome().then(
      (home) => {
        if (ignore) return
        const child = home?.child
        if (child) {
          setChildId(child.id)
          setForm({
            name: child.name,
            age: String(child.age),
            gender: child.gender,
            likes: child.likes ?? '',
            fears: child.fears,
          })
        }
        setLoad({ status: 'done', error: null })
      },
      (e) => {
        if (ignore) return
        // TODO(bombom-be#14): AuthProvider와 같은 임시 처리. /api/home이 생기면 404 분기를 지운다
        if (e.status === 404) setLoad({ status: 'done', error: null })
        else setLoad({ status: 'error', error: e })
      },
    )
    return () => {
      ignore = true
    }
  }, [reloadKey])

  if (load.status === 'loading') return <Loading />
  if (load.status === 'error') {
    return (
      <ErrorMessage
        message={load.error.message}
        onRetry={() => {
          setLoad({ status: 'loading', error: null })
          setReloadKey((key) => key + 1)
        }}
      />
    )
  }

  const isEdit = childId != null
  const name = form.name.trim()
  const canSubmit =
    name !== '' && form.age !== '' && form.gender !== '' && form.fears.length > 0 && !submitting

  const change = (key, value) => setForm((prev) => ({ ...prev, [key]: value }))

  const toggleFear = (code) =>
    change(
      'fears',
      form.fears.includes(code) ? form.fears.filter((fear) => fear !== code) : [...form.fears, code],
    )

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!canSubmit) return
    setError('')
    setFieldErrors({})
    setSubmitting(true)
    const body = {
      name,
      age: Number(form.age),
      gender: form.gender,
      likes: form.likes.trim(),
      fears: form.fears,
    }
    try {
      if (isEdit) await updateChild(childId, body)
      else await createChild(body)
      // 아이 등록 여부를 다시 확인해야 보호 경로가 /home을 열어 준다
      await checkAuth()
      navigate('/home')
    } catch (e) {
      setError(e.message)
      setFieldErrors(toFieldErrors(e.fieldErrors))
      setSubmitting(false)
    }
  }

  const characterSrc = form.gender ? CHARACTER[form.gender] : null

  return (
    <div className="columns columns-side-right">
      <form className="card" onSubmit={handleSubmit} noValidate>
        <h1>우리 아이 알려주기</h1>
        <p className="sub-text">그림책 문장과 장면을 아이에게 맞추는 데 써요.</p>

        <div className="field">
          <label htmlFor="name">부르는 이름</label>
          <input
            id="name"
            maxLength={10}
            autoComplete="off"
            value={form.name}
            onChange={(event) => change('name', event.target.value)}
            aria-invalid={fieldErrors.name ? true : undefined}
            aria-describedby={fieldErrors.name ? 'name-error' : undefined}
          />
          <FieldError id="name-error" message={fieldErrors.name} />
        </div>

        <div className="field">
          <label htmlFor="age">나이</label>
          <input
            id="age"
            type="number"
            inputMode="numeric"
            min={1}
            max={18}
            step={1}
            value={form.age}
            onChange={(event) => change('age', event.target.value)}
            aria-invalid={fieldErrors.age ? true : undefined}
            aria-describedby={fieldErrors.age ? 'age-error' : undefined}
          />
          <FieldError id="age-error" message={fieldErrors.age} />
        </div>

        <ChoiceGroup
          label="성별"
          variant="box"
          options={GENDER}
          value={form.gender}
          onSelect={(code) => change('gender', code)}
        />
        <p className="sub-text">그림책 속 아이 모습을 정하는 데 써요.</p>
        <FieldError message={fieldErrors.gender} />

        <div className="field">
          <label htmlFor="likes">좋아하는 것</label>
          <input
            id="likes"
            maxLength={50}
            autoComplete="off"
            value={form.likes}
            onChange={(event) => change('likes', event.target.value)}
            aria-invalid={fieldErrors.likes ? true : undefined}
            aria-describedby={fieldErrors.likes ? 'likes-error' : undefined}
          />
          <FieldError id="likes-error" message={fieldErrors.likes} />
        </div>
        <p className="sub-text">힘든 순간을 견디는 방법으로 그림책에 넣어요.</p>

        <ChoiceGroup
          label="힘들어하는 것 (여러 개 고를 수 있어요)"
          options={FEAR}
          value={form.fears}
          onSelect={toggleFear}
        />
        <FieldError message={fieldErrors.fears} />

        {error && (
          <p className="error-text" role="alert">
            {error}
          </p>
        )}

        <div className="row">
          <button
            type="submit"
            className="btn btn-primary"
            style={{ flex: 1 }}
            disabled={!canSubmit}
          >
            {submitting ? '저장하고 있어요' : '저장하기'}
          </button>
          {isEdit && (
            <button
              type="button"
              className="btn btn-outline"
              disabled={submitting}
              onClick={() => navigate('/home')}
            >
              취소
            </button>
          )}
        </div>
      </form>

      <aside className="stack">
        <section className="card card-sky" aria-live="polite">
          <h2>그림책에 이렇게 나와요</h2>
          {characterSrc && brokenImage !== characterSrc ? (
            <img
              className="character-preview"
              src={characterSrc}
              alt={`${GENDER[form.gender]} 캐릭터`}
              onError={() => setBrokenImage(characterSrc)}
            />
          ) : (
            <p className="sub-text">
              {characterSrc
                ? `${GENDER[form.gender]} 캐릭터 그림을 불러오지 못했어요.`
                : '성별을 고르면 그림책 속 모습이 보여요.'}
            </p>
          )}
          <p>{name ? `${withSubject(name)} 주인공이에요` : '우리 아이가 주인공이에요'}</p>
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
