import { useEffect, useState } from 'react'

// F-07 읽어주기. 브라우저 음성 합성(Web Speech API)으로 현재 쪽 본문만 읽는다.
// - 한국어(ko-KR), 속도 0.9
// - 읽는 중에 다시 누르면 멈춤
// - text가 바뀌거나(쪽을 넘김) 화면을 떠나면 멈춤
// - 한국어 음성이 없는 브라우저에서는 버튼을 비활성화하고 안내 문구를 보여 줌

const LANG = 'ko-KR'
const RATE = 0.9

const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined

const findKoreanVoice = () =>
  synth?.getVoices().find((voice) => voice.lang.replace('_', '-').startsWith('ko'))

export default function ReadAloudButton({ text }) {
  // 'checking': 음성 목록을 불러오는 중, 'ready': 한국어 음성 있음, 'unsupported': 없음
  const [support, setSupport] = useState(() => {
    if (!synth) return 'unsupported'
    return findKoreanVoice() ? 'ready' : 'checking'
  })
  const [speaking, setSpeaking] = useState(false)

  // 브라우저에 따라 음성 목록이 늦게 채워지므로 voiceschanged를 기다린다.
  useEffect(() => {
    if (!synth || support !== 'checking') return undefined
    const update = () => setSupport(findKoreanVoice() ? 'ready' : 'unsupported')
    synth.addEventListener('voiceschanged', update)
    // 이벤트가 오지 않는 브라우저를 위해 잠시 뒤 한 번 더 확인한다.
    const timer = setTimeout(update, 1500)
    return () => {
      synth.removeEventListener('voiceschanged', update)
      clearTimeout(timer)
    }
  }, [support])

  // 쪽을 넘기거나(text 변경) 화면을 떠나면 읽기를 멈춘다.
  useEffect(
    () => () => {
      synth?.cancel()
      setSpeaking(false)
    },
    [text],
  )

  const handleClick = () => {
    if (speaking) {
      synth.cancel()
      setSpeaking(false)
      return
    }
    if (!text) return

    synth.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = LANG
    utterance.rate = RATE
    const voice = findKoreanVoice()
    if (voice) utterance.voice = voice
    utterance.onend = () => setSpeaking(false)
    utterance.onerror = () => setSpeaking(false)
    setSpeaking(true)
    synth.speak(utterance)
  }

  const unsupported = support === 'unsupported'

  return (
    <>
      <button
        type="button"
        className="btn btn-outline btn-small"
        onClick={handleClick}
        disabled={support !== 'ready' || !text}
        aria-pressed={speaking}
      >
        {speaking ? '읽기 멈추기' : '읽어주기'}
      </button>
      {unsupported && (
        <p className="sub-text" role="note">
          이 브라우저에는 한국어 음성이 없어 읽어주기를 쓸 수 없어요. Chrome에서 열어 주세요.
        </p>
      )}
    </>
  )
}
