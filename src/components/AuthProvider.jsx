import { useCallback, useEffect, useState } from 'react'
import * as authApi from '../api/auth'
import { setAuthRequiredHandler } from '../api/client'
import { getHome } from '../api/home'
import { AuthContext } from './AuthContext'

const GUEST = { status: 'guest', hasChild: false, error: null }

export default function AuthProvider({ children }) {
  const [auth, setAuth] = useState({ status: 'loading', hasChild: false, error: null })

  // GET /api/home으로 로그인 여부와 아이 등록 여부를 확인한다.
  // 앱이 처음 열릴 때, 로그인 직후, 아이 프로필을 저장한 직후에 부른다.
  const checkAuth = useCallback(
    () =>
      getHome().then(
        (home) => setAuth({ status: 'user', hasChild: home?.child != null, error: null }),
        (error) =>
          setAuth(error.status === 401 ? GUEST : { status: 'error', hasChild: false, error }),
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

  const logout = async () => {
    await authApi.logout()
    setAuth(GUEST)
  }

  return <AuthContext value={{ ...auth, checkAuth, login, logout }}>{children}</AuthContext>
}
