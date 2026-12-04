import { request } from './client'

// F-04. 이야기와 쪽 조회 (스펙 4장). { id, title, placeName, companion, visitStatus, pages: [...] }
export const getStory = (storyId) => request(`/stories/${storyId}`)
