import { request } from './client'

// F-03. story: { childId, placeType, companion, placeName, reason, uploadImageIds, placeNotes }
export const createStory = (story) => request('/stories', { method: 'POST', body: story })

// TODO(F-03): POST /api/uploads (장소 사진 업로드 → imageId)
// 멀티파트 필드 이름이 스펙에 없어 백엔드와 정한 뒤 만든다. client.js에 FormData 전송도 추가한다.

// F-04
export const getStory = (storyId) => request(`/stories/${storyId}`)

// 본문 문장(text)만 고칠 수 있다
export const updatePageText = (storyId, pageNo, text) =>
  request(`/stories/${storyId}/pages/${pageNo}`, { method: 'PATCH', body: { text } })

export const deletePage = (storyId, pageNo) =>
  request(`/stories/${storyId}/pages/${pageNo}`, { method: 'DELETE' })

// F-05. visit: { visitedOn, feeling, wentWell, hardPoints }
export const createVisit = (storyId, visit) =>
  request(`/stories/${storyId}/visits`, { method: 'POST', body: visit })
