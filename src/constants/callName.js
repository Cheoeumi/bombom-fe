// 이름 끝에 받침이 있으면 '이'를 붙인다 (서준 → 서준이, 지우 → 지우)
export function toCallName(name) {
  const code = name.charCodeAt(name.length - 1) - 0xac00
  const hasFinalConsonant = code >= 0 && code <= 11171 && code % 28 !== 0
  return hasFinalConsonant ? `${name}이` : name
}
