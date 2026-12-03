// 선택 버튼 묶음. options는 constants/labels.js의 { 코드 값: 라벨 }
// 하나만 고르면 value에 문자열을, 여러 개를 고르면 배열을 넣는다.
export default function ChoiceGroup({ label, options, value, onSelect, variant = 'chip' }) {
  const isSelected = (code) => (Array.isArray(value) ? value.includes(code) : value === code)

  return (
    <fieldset className="field">
      <legend>{label}</legend>
      <div className={`choices choices-${variant}`}>
        {Object.entries(options).map(([code, text]) => (
          <button
            key={code}
            type="button"
            className="choice"
            aria-pressed={isSelected(code)}
            onClick={onSelect && (() => onSelect(code))}
          >
            {text}
          </button>
        ))}
      </div>
    </fieldset>
  )
}
