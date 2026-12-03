import { useCallback, useEffect, useState } from 'react'
import * as authApi from '../api/auth'
import { setAuthRequiredHandler } from '../api/client'
import { getHome } from '../api/home'
import { AuthContext } from './AuthContext'

const GUEST = { status: 'guest', hasChild: false, error: null }
const NO_CHILD = { status: 'user', hasChild: false, error: null }

// TODO(bombom-be#14): 백엔드에 GET /api/home이 생기면 404 분기와 NO_CHILD를 지운다.
// 지금은 로그인하지 않으면 401, 로그인하면 404라서 404를 '로그인함, 아이 없음'으로 본다.
const toAuth = (error) => {
  if (error.status === 401) return GUEST
  if (error.status === 404) return NO_CHILD
  return { status: 'error', hasChild: false, error }
}

export default function AuthProvider({ children }) {
  const [auth, setAuth] = useState({ status: 'loading', hasChild: false, error: null })

  // GET /api/home으로 로그인 여부와 아이 등록 여부를 확인한다.
  // 로그인 직후, 아이 프로필을 저장한 직후에도 불러야 한다.
  const checkAuth = useCallback(
    () =>
      getHome().then(
        (home) => setAuth({ status: 'user', hasChild: home?.child != null, error: null }),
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
