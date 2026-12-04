import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { getHome } from '../api/home'
import { createStory } from '../api/stories'
import { ACCEPTED_TYPES, shrinkImage, uploadImage } from '../api/uploads'
import CheoumiBubble from '../components/CheoumiBubble'
import ChoiceGroup from '../components/ChoiceGroup'
import GeneratingOverlay from '../components/GeneratingOverlay'
import { Empty, ErrorMessage, Loading } from '../components/Status'
import { COMPANION, FEAR, PLACE_TYPE } from '../constants/labels'

// S4 새 이야기 (F-03)
// 입력: 가는 곳·함께 가는 사람·어떤 일로 가나요?(필수), 장소 이름(20자), 장소 사진(최대 3장), 장소에 대해 아는 것(200자)

const MAX_PHOTOS = 3
const LIMIT = { placeName: 20, reason: 50, placeNotes: 200 }

let photoKey = 0

export default function NewStoryPage() {
  const navigate = useNavigate()

  // 요약 패널에 쓸 아이 정보 (GET /api/home). undefined: 불러오는 중, null: 아이 없음
  const [child, setChild] = useState(undefined)
  const [loadError, setLoadError] = useState(null)

  const [placeType, setPlaceType] = useState('')
  const [companion, setCompanion] = useState('')
  const [placeName, setPlaceName] = useState('')
  const [reason, setReason] = useState('')
  const [placeNotes, setPlaceNotes] = useState('')
  // { key, previewUrl, status: 'uploading' | 'done' | 'error', imageId, error }
  const [photos, setPhotos] = useState([])
  // 사진을 고를 때 걸러 낸 파일 안내 (형식 오류, 3장 초과)
  const [photoNotice, setPhotoNotice] = useState('')

  const [generating, setGenerating] = useState(false)
  const [submitError, setSubmitError] = useState(null)

  const loadChild = useCallback(
    () =>
      getHome().then(
        (home) => {
          setChild(home?.child ?? null)
          setLoadError(null)
        },
        (error) => setLoadError(error),
      ),
    [],
  )

  useEffect(() => {
    loadChild()
  }, [loadChild])

  // 화면을 떠나면 사진 미리보기 주소를 정리한다
  const photosRef = useRef(photos)
  useEffect(() => {
    photosRef.current = photos
  }, [photos])
  useEffect(
    () => () => photosRef.current.forEach((photo) => URL.revokeObjectURL(photo.previewUrl)),
    [],
  )

  const updatePhoto = (key, changes) =>
    setPhotos((current) =>
      current.map((photo) => (photo.key === key ? { ...photo, ...changes } : photo)),
    )

  // 사진을 고르면 바로 줄여서 올리고 imageId를 받아 둔다
  const handleFiles = async (event) => {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ''

    // jpg·png가 아닌 파일과 3장을 넘는 파일은 올리지 않고 알려 준다
    const images = files.filter((file) => ACCEPTED_TYPES.includes(file.type))
    const room = MAX_PHOTOS - photos.length
    const accepted = images.slice(0, room)
    const notices = []
    if (images.length < files.length) notices.push('jpg, png 사진만 올릴 수 있어요.')
    if (images.length > room) {
      notices.push(`사진은 최대 ${MAX_PHOTOS}장까지라 ${images.length - room}장은 빼고 올렸어요.`)
    }
    setPhotoNotice(notices.join(' '))

    for (const file of accepted) {
      const key = ++photoKey
      const previewUrl = URL.createObjectURL(file)
      setPhotos((current) => [...current, { key, previewUrl, status: 'uploading' }])
      try {
        const blob = await shrinkImage(file)
        const { imageId } = await uploadImage(blob, file.name.replace(/\.\w+$/, '.jpg'))
        updatePhoto(key, { status: 'done', imageId })
      } catch (error) {
        updatePhoto(key, { status: 'error', error: error.message })
      }
    }
  }

  const removePhoto = (key) =>
    setPhotos((current) => {
      const target = current.find((photo) => photo.key === key)
      if (target) URL.revokeObjectURL(target.previewUrl)
      return current.filter((photo) => photo.key !== key)
    })

  const uploading = photos.some((photo) => photo.status === 'uploading')
  const filled = Boolean(placeType && companion && reason.trim())
  const canSubmit = filled && child && !uploading && !generating

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!canSubmit) return
    setSubmitError(null)
    setGenerating(true)
    try {
      const story = await createStory({
        childId: child.id,
        placeType,
        companion,
        placeName: placeName.trim() || null,
        reason: reason.trim(),
        uploadImageIds: photos
          .filter((photo) => photo.status === 'done')
          .map((photo) => photo.imageId),
        placeNotes: placeNotes.trim() || null,
      })
      navigate(`/stories/${story.id}`)
    } catch (error) {
      setSubmitError(error)
      setGenerating(false)
    }
  }

  const placeLabel = placeName.trim() || PLACE_TYPE[placeType]

  return (
    <>
      {generating && <GeneratingOverlay />}
      {/* 생성 중에는 아래 입력을 누르거나 키보드로 옮겨 갈 수 없게 한다 */}
      <form className="columns columns-side-right" onSubmit={handleSubmit} inert={generating}>
        <section className="card">
          <h1>어디에 처음 가나요?</h1>
          <p className="sub-text">가는 곳을 알려주면 처음이가 먼저 다녀와서 그림책으로 만들어요.</p>
          <ChoiceGroup
            label="가는 곳"
            variant="box"
            options={PLACE_TYPE}
            value={placeType}
            onSelect={setPlaceType}
          />
          <ChoiceGroup
            label="이번에 함께 가는 사람"
            options={COMPANION}
            value={companion}
            onSelect={setCompanion}
          />
          <TextInput
            id="placeName"
            label="장소 이름 (선택)"
            value={placeName}
            onChange={setPlaceName}
            maxLength={LIMIT.placeName}
            placeholder="예: 하늘치과"
          />
          <TextInput
            id="reason"
            label="어떤 일로 가나요?"
            value={reason}
            onChange={setReason}
            maxLength={LIMIT.reason}
            placeholder="예: 충치가 생겨서 치료받으러 가요"
            required
          />
          <p className="sub-text">한 줄이면 충분해요. 그림책의 중심 장면이 돼요.</p>

          <div className="field">
            <label htmlFor="photos">장소 사진 (선택, 최대 {MAX_PHOTOS}장)</label>
            <input
              id="photos"
              type="file"
              accept={ACCEPTED_TYPES.join(',')}
              multiple
              onChange={handleFiles}
              disabled={photos.length >= MAX_PHOTOS || generating}
            />
            {photoNotice && (
              <p className="error-text" role="alert">
                {photoNotice}
              </p>
            )}
            {photos.length > 0 && (
              <ul className="photo-list">
                {photos.map((photo) => (
                  <li key={photo.key} className="photo-item">
                    <img src={photo.previewUrl} alt="올린 장소 사진" />
                    <p className={photo.status === 'error' ? 'error-text' : 'sub-text'}>
                      {photo.status === 'uploading' && '올리고 있어요'}
                      {photo.status === 'done' && '올렸어요'}
                      {photo.status === 'error' && photo.error}
                    </p>
                    <button
                      type="button"
                      className="btn btn-outline btn-small"
                      onClick={() => removePhoto(photo.key)}
                      disabled={generating}
                    >
                      빼기
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <p className="sub-text">사람 얼굴이 나오지 않은 장소 사진만 올려 주세요.</p>

          <div className="field">
            <label htmlFor="placeNotes">장소에 대해 아는 것 (선택)</label>
            <textarea
              id="placeNotes"
              rows={4}
              maxLength={LIMIT.placeNotes}
              placeholder="예: 대기실에 작은 TV가 있고, 진료실 문은 유리문이에요."
              value={placeNotes}
              onChange={(event) => setPlaceNotes(event.target.value)}
            />
            <p className="sub-text">
              {placeNotes.length} / {LIMIT.placeNotes}자
            </p>
          </div>
        </section>

        <aside className="stack">
          <section className="card">
            <h2>이렇게 반영해서 만들어요</h2>
            <Summary
              child={child}
              loadError={loadError}
              onRetry={loadChild}
              situation={[placeLabel, companion && `${COMPANION[companion]}와 함께`, reason.trim()]}
            />
            {submitError && (
              <p className="error-text" role="alert">
                {submitError.message}
              </p>
            )}
            <button type="submit" className="btn btn-primary" disabled={!canSubmit}>
              {generating
                ? '처음이가 그림책을 만들고 있어요'
                : submitError?.code === 'AI_TEXT_FAILED'
                  ? '다시 만들기'
                  : '처음이에게 부탁하기'}
            </button>
            <p className="sub-text" role={generating ? 'status' : undefined}>
              30초에서 1분쯤 걸려요
            </p>
            <p className="sub-text">봄봄은 치료가 아닌 준비 보조 도구예요.</p>
          </section>
          <CheoumiBubble>
            {placeLabel
              ? `${placeLabel}에 먼저 다녀올게. 힘들어하는 것도 꼭 알려줄게!`
              : '어디에 가는지 알려주면 먼저 다녀올게!'}
          </CheoumiBubble>
        </aside>
      </form>
    </>
  )
}

// 오른쪽 요약 패널: 아이, 이번 상황, 미리 알려줄 것(fears), 견디는 방법(likes)
// TODO: '지난번 기록'은 조회할 API가 스펙에 없어 아직 숨긴다 (스펙: 기록이 없으면 칸을 숨김)
function Summary({ child, loadError, onRetry, situation }) {
  if (loadError) return <ErrorMessage message={loadError.message} onRetry={onRetry} />
  if (child === undefined) return <Loading message="아이 정보를 불러오고 있어요" />
  if (child === null) return <Empty message="아이 프로필을 먼저 등록해 주세요." />

  const filledSituation = situation.filter(Boolean)
  return (
    <dl className="summary">
      <dt className="sub-text">아이</dt>
      <dd>
        {child.name} · {child.age}살
      </dd>
      <dt className="sub-text">이번 상황</dt>
      <dd>{filledSituation.length > 0 ? filledSituation.join(' · ') : '아직 고르지 않았어요'}</dd>
      <dt className="sub-text">미리 알려줄 것</dt>
      <dd>{child.fears?.map((fear) => FEAR[fear]).join(', ')}</dd>
      {child.likes && (
        <>
          <dt className="sub-text">견디는 방법</dt>
          <dd>{child.likes}</dd>
        </>
      )}
    </dl>
  )
}

function TextInput({ id, label, value, onChange, maxLength, placeholder, required }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        maxLength={maxLength}
        placeholder={placeholder}
        required={required}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  )
}
