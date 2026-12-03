import { request } from './client'

// F-02. 요청 { name, age, gender, likes, fears }, 응답 { id, name, age, gender, likes, fears }
export const createChild = (child) => request('/children', { method: 'POST', body: child })

export const updateChild = (childId, child) =>
  request(`/children/${childId}`, { method: 'PUT', body: child })
