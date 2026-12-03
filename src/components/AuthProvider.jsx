import { useCallback, useEffect, useState } from 'react'
import { setAuthRequiredHandler } from '../api/client'
import { getHome } from '../api/home'
import { AuthContext } from './AuthContext'

const GUEST = { status: 'guest', hasChild: false, error: null }

// TODO(F-01): 로그인·로그아웃 추가
export default function AuthProvider({ children }) {
  const [auth, setAuth] = useState({ status: 'loading', hasChild: false, error: null })

  // GET /api/home으로 로그인 여부와 아이 등록 여부를 확인한다.
  // 로그인 직후, 아이 프로필을 저장한 직후에도 불러야 한다.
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

  return <AuthContext value={{ ...auth, checkAuth }}>{children}</AuthContext>
}
