import { useCallback, useEffect, useState } from 'react'
import * as authApi from '../api/auth'
import { setAuthRequiredHandler } from '../api/client'
import { getHome } from '../api/home'
import { AuthContext } from './AuthContext'

const GUEST = { status: 'guest', error: null }
const USER = { status: 'user', error: null }

const toAuth = (error) => (error.status === 401 ? GUEST : { status: 'error', error })

export default function AuthProvider({ children }) {
  const [auth, setAuth] = useState({ status: 'loading', error: null })

  // GET /api/home으로 로그인 여부를 확인한다 (200이면 로그인, 401이면 로그아웃).
  // 아이 프로필이 없어도(child: null) 로그인 상태이며, 홈에서 아이 등록을 안내한다 (스펙 2장).
  const checkAuth = useCallback(
    () =>
      getHome().then(
        () => setAuth(USER),
        (error) => setAuth(toAuth(error)),
      ),
    [],
  )

  useEffect(() => {
    setAuthRequiredHandler(() => setAuth(GUEST))
    checkAuth()
  }, [checkAuth])

  const login = async (form) => {
    await authApi.login(form)
    await checkAuth()
  }

  // 서버 세션을 만료시키고 로그아웃 상태로 바꾼다. ProtectedRoute가 '/'로 보낸다.
  // 서버 호출이 실패해도(이미 만료된 세션 등) 화면은 로그아웃 상태로 둔다.
  const logout = async () => {
    try {
      await authApi.logout()
    } finally {
      setAuth(GUEST)
    }
  }

  return <AuthContext value={{ ...auth, checkAuth, login, logout }}>{children}</AuthContext>
}
