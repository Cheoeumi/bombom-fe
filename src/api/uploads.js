import { request } from './client'

// F-03. 장소 사진 업로드 (스펙 4장 POST /api/uploads) → { imageId }
// 멀티파트 필드 이름은 'file' (백엔드 #7과 맞춰야 함)
export const uploadImage = (blob, fileName) => {
  const form = new FormData()
  form.append('file', blob, fileName)
  return request('/uploads', { method: 'POST', body: form })
}

// 올리기 전에 긴 변 1024px, 1MB 이하 JPEG로 줄인다 (스펙 0장 이미지 크기)
const MAX_SIDE = 1024
const MAX_BYTES = 1024 * 1024
export const ACCEPTED_TYPES = ['image/jpeg', 'image/png']

export async function shrinkImage(file) {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const context = canvas.getContext('2d')
  // PNG의 투명한 부분이 검게 나오지 않도록 흰 배경을 깐다
  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()

  // 1MB를 넘으면 품질을 낮춰 다시 만든다
  for (const quality of [0.85, 0.75, 0.65, 0.5]) {
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality))
    if (blob && blob.size <= MAX_BYTES) return blob
  }
  throw new Error('사진 용량을 1MB 이하로 줄이지 못했어요. 다른 사진을 골라 주세요.')
}
