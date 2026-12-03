import { useState } from 'react'
import { Navigate } from 'react-router'
import { signup } from '../api/auth'
import { useAuth } from '../components/AuthContext'
import { Loading } from '../components/Status'
import { CHEOUMI, LOGO } from '../constants/images'

// S1 시작·로그인 (F-01)
export default function StartPage() {
  const { status, hasChild, checkAuth, login } = useAuth()
  const [isSignup, setIsSignup] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (status === 'loading') return <Loading />
  if (status === 'user') return <Navigate to={hasChild ? '/home' : '/profile'} replace />

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      if (isSignup) {
        await signup({ email, password })
        // 가입할 때 세션이 발급되면 바로 들어가고, 아니면 로그인 모드로 돌아간다
        setIsSignup(false)
        await checkAuth()
      } else {
        await login({ email, password })
      }
    } catch (e) {
      setError(e.message)
    } finally {
      setSubmitting(false)
    }
  }

  // TODO(F-01): fieldErrors 표시, 완료 조건 확인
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
        <h1>{isSignup ? '회원가입' : '로그인'}</h1>
        <div className="field">
          <label htmlFor="email">이메일</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="password">비밀번호</label>
          <input
            id="password"
            type="password"
            autoComplete={isSignup ? 'new-password' : 'current-password'}
            required
            minLength={isSignup ? 8 : undefined}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        {error && (
          <p className="error-text" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {isSignup ? '회원가입' : '로그인'}
        </button>
        <button
          type="button"
          className="btn btn-yellow"
          onClick={() => {
            setIsSignup(!isSignup)
            setError('')
          }}
        >
          {isSignup ? '로그인으로 돌아가기' : '처음이에요, 회원가입할게요'}
        </button>
        <p className="sub-text">아이 사진이나 실명 없이도 시작할 수 있어요.</p>
      </form>
    </main>
  )
}
