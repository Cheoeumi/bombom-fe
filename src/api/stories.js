import { request } from './client'

// F-04. 이야기와 쪽 조회 (스펙 4장). { id, title, placeName, companion, visitStatus, pages: [...] }
export const getStory = (storyId) => request(`/stories/${storyId}`)

// F-03. 이야기 생성 (스펙 4장). 문장 생성까지 끝나면 201 { id, title, textStatus, pages }
// body: { childId, placeType, companion, placeName, reason, uploadImageIds, placeNotes }
export const createStory = (story) => request('/stories', { method: 'POST', body: story })

// F-04. 문장 고치기 (스펙 4장). 요청 { text } → 200 { pageNo, text, edited }
export const updatePageText = (storyId, pageNo, text) =>
  request(`/stories/${storyId}/pages/${pageNo}`, { method: 'PATCH', body: { text } })

// F-04. 이 쪽 빼기 (스펙 8장). 200 + 쪽을 뺀 뒤의 이야기 전체 (getStory와 같은 형식, 번호가 당겨짐)
export const deletePage = (storyId, pageNo) =>
  request(`/stories/${storyId}/pages/${pageNo}`, { method: 'DELETE' })
