# 작업 기록

## 2026-12-04 S1 회원가입 버튼 제거 (#26)

- 회원가입은 범위에서 일단 제외(관리자 계정으로만 로그인)라 S1 로그인 카드의 '처음이에요, 회원가입할게요' 버튼을 뺌
- 확인: `npm run lint`, `npm run build`, 개발 서버 S1에서 버튼이 없는 것 확인

## 2026-12-04 글꼴 Pretendard 적용 (#19)

- `pretendard` npm 패키지(1.3.9)의 가변 글꼴 dynamic subset을 `main.jsx`에서 불러와 앱에 포함 (외부 CDN 없음, 쓰는 글자 범위만 받음)
- `--font-base`를 `'Pretendard Variable', Pretendard, …`로 변경. 기존 `IBM Plex Sans KR`은 불러오는 곳이 없어 실제로는 시스템 글꼴이 보이고 있었음
- 확인: `npm run lint`, `npm run build`, 개발 서버 S1에서 `font-family`와 Pretendard 글꼴 로드(subset 9개) 확인

## 2026-12-04 S4 새 이야기 (#5)

- `api/uploads.js`: `shrinkImage`(긴 변 1024px, 1MB 이하 JPEG로 줄임, PNG 투명 부분은 흰 배경), `uploadImage`(`POST /api/uploads`, 멀티파트 필드 `file`)
- `api/client.js`: body가 `FormData`면 JSON으로 바꾸지 않고 그대로 보냄
- `api/stories.js`의 `createStory`
- 입력 상태·글자 수 제한, 필수(가는 곳·함께 가는 사람·어떤 일로 가나요?)가 비거나 사진을 올리는 중이면 생성 버튼 비활성
- 사진은 고르는 즉시 줄여서 올리고 `imageId`를 받아 둠. 미리보기·상태·빼기, 최대 3장, jpg·png만
- 요약 패널: `GET /api/home`의 아이 정보로 아이·이번 상황·미리 알려줄 것(fears)·견디는 방법(likes). 로딩·에러 상태
- 생성 중 버튼 문구 "처음이가 그림책을 만들고 있어요", 다시 누를 수 없음. 성공 시 `/stories/{id}`, `AI_TEXT_FAILED`면 "다시 만들기"
- 확인: `npm run lint`, `npm run build`, 개발 서버에서 `shrinkImage`(4000×3000 PNG 491KB → 1024×768 JPEG 297KB)
- 확인하지 못함: 실제 업로드·생성 (백엔드 #7·#8 없음, 아이 프로필이 없어 S4 진입 불가), 스펙 F-03 완료 조건

### 정해야 할 것

- 업로드 멀티파트 필드 이름: 프런트는 `file`로 보냄 → 백엔드 #7과 맞춰야 함
- '지난번 기록'을 조회할 API가 스펙에 없어 요약 패널에서 숨김

## 2026-12-04 S6 다녀온 뒤 기록 (#8)

- `api/stories.js`의 `getStory`, `api/visits.js`의 `createVisit` (스펙 4장 형식)
- 왼쪽 이야기 카드: `GET /api/stories/{storyId}`로 제목·장소·동행자, 1쪽 그림(없으면 `drawing.jpg`). 로딩·에러(다시 시도) 상태
- 입력: 다녀온 날(기본 오늘, Asia/Seoul, 미래 날짜 불가), 오늘 어땠나요?(필수), 잘한 점·힘들었던 점(200자, 글자 수 표시). 필수가 비면 저장 버튼 비활성
- 저장 성공 시 `/home`, 실패 시 서버 `message` 표시. "그림책으로"는 저장 없이 S5로 이동
- 확인: `npm run lint`, `npm run build`
- 확인하지 못함: 실제 저장·조회 (백엔드 `GET /api/stories/{id}`(be#11), `POST .../visits`(be#13)가 아직 없음), 스펙 F-05 완료 조건

## 2026-12-04 읽어주기 (#7)

- `components/ReadAloudButton`: Web Speech API(`ko-KR`, 속도 0.9)로 받은 `text`만 읽음. 읽는 중 다시 누르면 멈춤, `text`가 바뀌거나(쪽 넘김) 화면을 떠나면 멈춤
- 한국어 음성이 없으면 버튼 비활성 + "Chrome에서 열어 주세요" 안내. 음성 목록이 늦게 채워지는 브라우저를 위해 `voiceschanged`를 기다리고 1.5초 뒤 한 번 더 확인
- S5(`StoryPage`)의 읽어주기 버튼 자리에 연결. 지금은 임시 문장(`pageText`)을 읽고, S5 구현(#6) 때 현재 쪽 본문으로 바꾸면 됨 (처음이 한마디는 넘기지 않음)
- 확인: `npm run lint`, `npm run build`, 앱 안 브라우저(Chromium)에 한국어 음성(Microsoft Heami) 있음
- 확인하지 못함: S5 화면에서 실제 재생·멈춤 (아이 프로필이 없어 S5로 들어갈 수 없음). 배포 URL 확인

## 2026-12-04 로그아웃 (#2)

- `api/auth.js`의 `logout`, `AuthProvider`의 `logout`, 공통 메뉴의 로그아웃 버튼
- 로그아웃은 서버 호출이 실패해도 화면을 로그아웃 상태로 바꾸고, `replace`로 S1에 이동해 뒤로 가기로 보호 화면에 돌아가지 않게 함
- 회원가입은 범위에서 일단 제외 (관리자 계정으로만 로그인). '회원가입할게요' 버튼은 비활성 그대로 둠
- 확인: 로컬 화면 + 로컬 백엔드(Neon DB). 로그인 → `/profile`, 로그아웃 204 → `/`, 뒤로 가기 기록 없음, 로그아웃 후 `/profile` 직접 접속 시 `/`로 이동
- 확인하지 못함: 배포 URL에서 다시 확인

## 2026-12-04 백엔드 연결 확인용 로그인 (#2 일부)

- 목적: 화면에서 배포 백엔드에 연결되는지 확인. F-01의 실제 구현(회원가입·로그아웃 포함)은 #2에서 이어서 진행
- `src/api/auth.js`의 `login`, `AuthProvider`의 `login`, S1 입력·오류 문구
- 임시 처리: 백엔드에 `GET /api/home`이 없어 로그인 후 404가 온다. `AuthProvider`에서 404를 '로그인함, 아이 없음'으로 처리했고, bombom-be#14가 배포되면 지운다
- 확인: 로컬 화면 + 배포 백엔드, Chrome에서 틀린 비밀번호 오류 문구, 로그인 후 `/profile` 이동, 새로고침 후 로그인 유지
- 확인하지 못함: F-01 완료 조건 전체

## 2026-12-04 Vercel 배포와 백엔드 주소 연결 (#10)

- 배포 URL: https://bombom-nine.vercel.app/ (Vercel 프로젝트 `bombom`, `main` 브랜치)
- 비공개 조직 저장소는 Vercel Hobby로 배포할 수 없어 저장소를 Public으로 변경
- `vercel.json`의 API 주소를 임시값에서 `https://bombom-be.onrender.com`으로 변경
- 확인: 배포 URL의 시작 화면, 경로 직접 접속. Render 서버를 직접 호출해 헬스 체크 200, 로그인 200, 로그아웃 204, 로그인 전·로그아웃 후 `/api/home` 401
- 재배포 후 확인: 배포 URL을 거친 로그인 200, 세션 쿠키 유지, 로그아웃 204, 로그아웃 후 401
- 남은 것: 백엔드에 `GET /api/home`이 아직 없어 로그인 후 404

## 2026-12-04 프런트엔드 기본 틀

- React(Vite) 프로젝트, 라우팅, `AuthProvider`, `ProtectedRoute`, 라벨, 디자인 값, S1~S6 화면 틀
- Vite 새 템플릿의 기본 린터가 oxlint라서 CLAUDE.md 기준인 ESLint + Prettier로 구성
- 확인: `npm run lint`, `npm run build`, 가짜 API 응답으로 화면 6개를 Chrome에서 확인
- 확인하지 못함: 실제 백엔드 연결, Vercel 배포. 스펙 5장의 완료 조건은 아직 체크하지 않음
- 임시 파일: `public/illustrations/`의 표지 3장은 디자인 시안의 장면 그림, `drawing.jpg`는 처음이 그림으로 만든 것. 실제 그림 모델로 만든 파일로 교체 필요

- 처음에 함께 넣었던 기능 코드(로그인·회원가입·로그아웃, 홈·그림책 조회, 쪽 넘기기, 입력 상태, API 함수)는 팀원과 나눠 구현하기 위해 제거하고 틀만 남김

### 정해야 할 것

- 회원가입·로그인 요청·응답 형식, 가입 직후 세션 발급 여부
- `POST /api/uploads`의 멀티파트 필드 이름
- S4 '지난번 기록'을 조회할 API (현재 스펙에 없음)
- 시안 S3의 '그림책 주인공' 선택 (스펙에 없어서 만들지 않음)
- 그림 생성 실패 시 이미지: 스펙은 '장면 종류별', CLAUDE.md는 `drawing.jpg` 1장 (현재 후자)
