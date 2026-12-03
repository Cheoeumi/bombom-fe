import { createContext, useContext } from 'react'

// 화면 간에 공유하는 상태는 로그인 정보 하나뿐이다.
// status: 'loading' | 'guest' | 'user' | 'error'
export const AuthContext = createContext(null)

export const useAuth = () => useContext(AuthContext)
