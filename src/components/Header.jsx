import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import { LOGO } from '../constants/images'
import { useAuth } from './AuthContext'

const MENUS = [
  { to: '/home', label: '홈' },
  { to: '/profile', label: '아이 프로필' },
  { to: '/stories/new', label: '새 이야기' },
]

export default function Header() {
  const { logout } = useAuth()
  const { pathname } = useLocation()
  const [error, setError] = useState('')
  // 그림책 보기·기록 화면에서는 '홈'을 선택된 메뉴로 표시한다 (시안 기준)
  const current = MENUS.some((menu) => menu.to === pathname) ? pathname : '/home'

  const handleLogout = () => logout().catch((e) => setError(e.message))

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
        {error && <p className="error-text">{error}</p>}
        <button type="button" className="btn btn-outline btn-small" onClick={handleLogout}>
          로그아웃
        </button>
      </div>
    </header>
  )
}
