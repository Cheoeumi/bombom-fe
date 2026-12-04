import { Navigate, Outlet } from 'react-router'
import { useAuth } from './AuthContext'
import Header from './Header'
import { ErrorMessage, Loading } from './Status'

// 로그인이 필요한 화면을 감싼다. 로그인 후 화면의 공통 메뉴도 여기서 붙인다.
// 아이 프로필이 없어도 다른 화면으로 강제로 보내지 않는다. 홈에서 아이 등록을 안내한다 (스펙 2장).
export default function ProtectedRoute() {
  const { status, error, checkAuth } = useAuth()

  if (status === 'loading') return <Loading />
  if (status === 'error') return <ErrorMessage message={error.message} onRetry={checkAuth} />
  if (status === 'guest') return <Navigate to="/" replace />

  return (
    <>
      <Header />
      <main className="page">
        <Outlet />
      </main>
    </>
  )
}
