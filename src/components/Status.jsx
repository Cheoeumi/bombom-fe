// 데이터를 불러오는 화면의 3가지 상태: 로딩 · 빈 상태 · 에러

export function Loading({ message = '불러오고 있어요' }) {
  return (
    <p className="status" role="status">
      {message}
    </p>
  )
}

export function Empty({ message }) {
  return <p className="status">{message}</p>
}

export function ErrorMessage({ message, onRetry }) {
  return (
    <div className="status" role="alert">
      <p>{message}</p>
      {onRetry && (
        <button type="button" className="btn btn-outline" onClick={onRetry}>
          다시 시도
        </button>
      )}
    </div>
  )
}
