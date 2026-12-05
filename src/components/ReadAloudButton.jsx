import { useEffect, useRef, useState } from 'react'

// F-07 읽어주기. 브라우저 음성 합성(Web Speech API)으로 현재 쪽 본문만 읽는다.
// - 한국어(ko-KR), 속도 0.9
// - 브라우저에 있는 한국어 음성 중 더 자연스러운 음성을 먼저 고른다
// - 읽는 중에 다시 누르면 멈춤
// - 한 쪽을 다 읽으면 onFinish를 불러, 그림책 화면이 다음 쪽으로 넘기고 이어 읽게 한다 (autoStart)
// - text가 바뀌거나(쪽을 넘김) 화면을 떠나면 멈춤
// - 한국어 음성이 없는 브라우저에서는 버튼을 비활성화하고 안내 문구를 보여 줌

const LANG = 'ko-KR'
const RATE = 0.9

const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined

const isKorean = (voice) => voice.lang.replace('_', '-').startsWith('ko')

// 이름으로 음성의 자연스러움을 어림한다. 숫자가 클수록 먼저 고른다.
// Edge의 Natural(온라인) 음성 > Chrome의 Google 음성 > macOS 음성 > 그 밖의 기본 음성
const voiceScore = (voice) => {
  const name = voice.name.toLowerCase()
  if (name.includes('natural')) return 4
  if (name.includes('google')) return 3
  if (name.includes('yuna') || name.includes('siri')) return 2
  if (name.includes('online')) return 2
  return 1
}

const findKoreanVoice = () => {
  const voices = synth?.getVoices().filter(isKorean) ?? []
  return voices.reduce(
    (best, voice) => (voiceScore(voice) > voiceScore(best) ? voice : best),
    voices[0],
  )
}

export default function ReadAloudButton({ text, autoStart = false, onStart, onStop, onFinish }) {
  // 'checking': 음성 목록을 불러오는 중, 'ready': 한국어 음성 있음, 'unsupported': 없음
  const [support, setSupport] = useState(() => {
    if (!synth) return 'unsupported'
    return findKoreanVoice() ? 'ready' : 'checking'
  })
  const [speaking, setSpeaking] = useState(false)
  // 지금 읽고 있는 문장. 멈추거나 화면을 떠날 때 비워, 그 뒤에 오는 끝 알림을 무시한다
  const utteranceRef = useRef(null)
  // 최신 콜백을 쓰기 위해 ref에 둔다 (읽는 도중 부모가 다시 그려져도 괜찮게)
  const onFinishRef = useRef(onFinish)
  useEffect(() => {
    onFinishRef.current = onFinish
  }, [onFinish])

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

  const stop = () => {
    utteranceRef.current = null
    synth?.cancel()
    setSpeaking(false)
  }

  const speak = () => {
    if (!text) return
    synth.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = LANG
    utterance.rate = RATE
    const voice = findKoreanVoice()
    if (voice) utterance.voice = voice
    // 실제로 소리가 나기 시작하면 '읽기 멈추기'로 바꾼다 (이어 읽기로 저절로 시작한 경우 포함)
    utterance.onstart = () => {
      if (utteranceRef.current === utterance) setSpeaking(true)
    }
    utterance.onend = () => {
      if (utteranceRef.current !== utterance) return
      utteranceRef.current = null
      setSpeaking(false)
      onFinishRef.current?.()
    }
    utterance.onerror = () => {
      if (utteranceRef.current !== utterance) return
      utteranceRef.current = null
      setSpeaking(false)
    }
    utteranceRef.current = utterance
    synth.speak(utterance)
  }

  // 이어 읽기 중에 넘어온 쪽이면, 음성이 준비되는 대로 바로 읽는다.
  useEffect(() => {
    if (autoStart && support === 'ready') speak()
    // 쪽마다 새로 만들어지므로 처음 준비됐을 때 한 번만 읽는다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [support])

  // 쪽을 넘기거나(text 변경) 화면을 떠나면 읽기를 멈춘다.
  useEffect(
    () => () => {
      utteranceRef.current = null
      synth?.cancel()
      setSpeaking(false)
    },
    [text],
  )

  const handleClick = () => {
    if (speaking) {
      stop()
      onStop?.()
      return
    }
    speak()
    setSpeaking(true)
    onStart?.()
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
