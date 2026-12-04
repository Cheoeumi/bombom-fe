import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { LOGO } from '../constants/images'
import { useAuth } from './AuthContext'

const MENUS = [
  { to: '/home', label: '홈' },
  { to: '/profile', label: '아이 프로필' },
  { to: '/stories/new', label: '새 이야기' },
]

export default function Header() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { logout } = useAuth()
  const [loggingOut, setLoggingOut] = useState(false)

  // 로그아웃 후 S1으로. replace로 이동해 뒤로 가기로 보호 화면에 돌아가지 않게 한다.
  const handleLogout = async () => {
    setLoggingOut(true)
    try {
      await logout()
    } catch {
      // 서버 오류여도 화면은 이미 로그아웃 상태
    }
    navigate('/', { replace: true })
  }
  // 그림책 보기·기록 화면에서는 '홈'을 선택된 메뉴로 표시한다 (시안 기준)
  const current = MENUS.some((menu) => menu.to === pathname) ? pathname : '/home'

  return (
    <header className="header">
      <div className="header-inner">
        <Link to="/home">
          <img className="header-logo" src={LOGO} alt="봄봄" />
        </Link>
        <nav className="header-nav">
          {MENUS.map(({ to, label }) => (
            <Link key={to} to={to} aria-current={to === current ? 'page' : undefined}>
              {label}
            </Link>
          ))}
        </nav>
        <button
          type="button"
          className="btn btn-outline btn-small"
          onClick={handleLogout}
          disabled={loggingOut}
        >
          로그아웃
        </button>
      </div>
    </header>
  )
}
