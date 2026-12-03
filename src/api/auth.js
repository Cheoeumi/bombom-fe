import { request } from './client'

// F-01. 스펙 4장에 요청 예시가 없어 입력 항목(이메일, 비밀번호) 그대로 보낸다. 백엔드와 확인 필요
export const signup = ({ email, password }) =>
  request('/auth/signup', { method: 'POST', body: { email, password } })

export const login = ({ email, password }) =>
  request('/auth/login', { method: 'POST', body: { email, password } })

export const logout = () => request('/auth/logout', { method: 'POST' })
