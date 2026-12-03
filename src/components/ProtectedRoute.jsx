import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from './AuthContext'
import Header from './Header'
import { ErrorMessage, Loading } from './Status'

// 로그인이 필요한 화면을 감싼다. 로그인 후 화면의 공통 메뉴도 여기서 붙인다.
export default function ProtectedRoute() {
  const { status, hasChild, error, checkAuth } = useAuth()
  const { pathname } = useLocation()

  if (status === 'loading') return <Loading />
  if (status === 'error') return <ErrorMessage message={error.message} onRetry={checkAuth} />
  if (status === 'guest') return <Navigate to="/" replace />
  if (!hasChild && pathname !== '/profile') return <Navigate to="/profile" replace />

  return (
    <>
      <Header />
      <main className="page">
        <Outlet />
      </main>
    </>
  )
}
