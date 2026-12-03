import { request } from './client'

// F-01. 성공하면 세션 쿠키가 발급되고 { id, email }을 받는다
export const login = ({ email, password }) =>
  request('/auth/login', { method: 'POST', body: { email, password } })
