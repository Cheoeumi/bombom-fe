import { request } from './client'

// F-05. 다녀온 뒤 기록 저장 (스펙 4장). 응답 201 { id, storyVisitStatus }
// body: { visitedOn: 'YYYY-MM-DD', feeling, wentWell, hardPoints }
export const createVisit = (storyId, visit) =>
  request(`/stories/${storyId}/visits`, { method: 'POST', body: visit })
