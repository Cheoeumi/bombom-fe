import { request } from './client'

// F-02. child: { name, age, gender, likes, fears }
export const createChild = (child) => request('/children', { method: 'POST', body: child })

export const updateChild = (childId, child) =>
  request(`/children/${childId}`, { method: 'PUT', body: child })
