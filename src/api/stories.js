import { request } from './client'

// F-04. 이야기와 쪽 조회 (스펙 4장). { id, title, placeName, companion, visitStatus, pages: [...] }
export const getStory = (storyId) => request(`/stories/${storyId}`)

// F-03. 이야기 생성 (스펙 4장). 문장 생성까지 끝나면 201 { id, title, textStatus, pages }
// body: { childId, placeType, companion, placeName, reason, uploadImageIds, placeNotes }
export const createStory = (story) => request('/stories', { method: 'POST', body: story })
