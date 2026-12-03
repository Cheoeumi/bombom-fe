import { request } from './client'

// F-06. childId를 생략하면 첫 번째 아이 기준. 아이가 없으면 { child: null, stories: [] }
export const getHome = (childId) => request(childId ? `/home?childId=${childId}` : '/home')
