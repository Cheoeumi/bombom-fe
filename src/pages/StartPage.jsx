import { useState } from 'react'
import { Navigate } from 'react-router'
import { useAuth } from '../components/AuthContext'
import { Loading } from '../components/Status'
import { CHEOUMI, LOGO } from '../constants/images'

// S1 시작·로그인
// TODO(F-01): 회원가입(같은 입력 칸을 가입 모드로 전환)
export default function StartPage() {
  const { status, login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (status === 'loading') return <Loading />
  // 로그인하면 아이 프로필이 없어도 홈을 먼저 보여 준다 (스펙 2장)
  if (status === 'user') return <Navigate to="/home" replace />

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await login({ email, password })
    } catch (e) {
      setError(e.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="start">
      <section className="stack">
        <img className="start-logo" src={LOGO} alt="봄봄" />
        <h1>
          처음 가는 곳,
          <br />
          그림책으로 먼저 다녀와요
        </h1>
        <p>
          치과, 미용실, 마트처럼 아이가 처음 가는 곳에서 일어날 일을 우리 아이 맞춤 그림책으로 미리
          보여줘요.
        </p>
        <ol className="start-steps">
          <li>
            <p className="sub-text">하나</p>아이 정보 입력
          </li>
          <li>
            <p className="sub-text">둘</p>가는 곳 고르기
          </li>
          <li>
            <p className="sub-text">셋</p>그림책 함께 보기
          </li>
        </ol>
        <p className="sub-text">봄봄은 치료가 아닌 준비 보조 도구예요.</p>
      </section>

      <form className="card start-form" onSubmit={handleSubmit}>
        <img className="start-cheoumi" src={CHEOUMI} alt="" />
        <h1>로그인</h1>
        <div className="field">
          <label htmlFor="email">이메일</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="password">비밀번호</label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </div>
        {error && (
          <p className="error-text" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          로그인
        </button>
        <button type="button" className="btn btn-yellow" disabled>
          처음이에요, 회원가입할게요
        </button>
        <p className="sub-text">아이 사진이나 실명 없이도 시작할 수 있어요.</p>
      </form>
    </main>
  )
}
