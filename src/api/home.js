import { request } from './client'

// 로그인 보호에서 로그인 여부와 아이 등록 여부를 확인할 때, S2 홈(아이의 책장)을 그릴 때 쓴다
export const getHome = () => request('/home')
