// 서버 호출 공통 함수. fetch는 이 파일에서만 쓴다.

const NETWORK_MESSAGE = '서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.'

export class ApiError extends Error {
  constructor({ status = 0, code = null, message = NETWORK_MESSAGE, fieldErrors = [] } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.fieldErrors = fieldErrors
  }
}

// 서버가 AUTH_REQUIRED를 주면 AuthProvider가 로그아웃 상태로 바꾸도록 알린다.
let onAuthRequired = () => {}
export function setAuthRequiredHandler(handler) {
  onAuthRequired = handler
}

// body가 FormData(파일 업로드)면 그대로 보내고, 그 밖의 값은 JSON으로 보낸다.
export async function request(path, { method = 'GET', body } = {}) {
  const isForm = body instanceof FormData
  let response
  let text
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: body === undefined || isForm ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined || isForm ? body : JSON.stringify(body),
    })
    text = await response.text()
  } catch {
    throw new ApiError()
  }

  let data
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    // JSON이 아니면 우리 서버의 응답이 아니다 (서버가 꺼져 있거나 프록시 오류)
    throw new ApiError({ status: response.status })
  }

  if (!response.ok) {
    if (data?.code === 'AUTH_REQUIRED') onAuthRequired()
    throw new ApiError({ status: response.status, ...data })
  }
  return data
}
