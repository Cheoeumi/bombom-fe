# 봄봄 프런트엔드

그림책으로 먼저 다녀오는 곳, 봄봄. React(Vite) + React Router.

개발 규칙은 `CLAUDE.md`, 구현 기준은 `docs/SPEC.md`를 먼저 읽는다.

## 실행

Node.js 20.19 이상이 필요하다.

```bash
npm install      # 처음 한 번, package.json이 바뀌었을 때
npm run dev      # 개발 서버 → http://localhost:5173
```

로컬에서 `/api` 요청은 `http://localhost:8080`(Spring Boot)으로 넘어간다. 백엔드가 꺼져 있으면 시작 화면만 보인다.

| 명령어 | 하는 일 |
|---|---|
| `npm run lint` | ESLint 검사 (커밋 전에 통과해야 함) |
| `npm run format` | Prettier 정렬 |
| `npm run build` | 배포용 빌드 (`dist/`) |
| `npm run preview` | 빌드 결과 확인 |

## 구조

```
src
├─ api         서버 호출 함수 (fetch는 client.js에서만)
├─ pages       화면 S1~S6
├─ components  공통 컴포넌트, 로그인 상태(AuthProvider), ProtectedRoute
├─ constants   코드 값 ↔ 한국어 라벨, 이미지 주소
└─ styles      tokens.css(색·글자·간격), global.css
```

| 화면 | 파일 | 구현할 기능 |
|---|---|---|
| S1 시작·로그인 | `StartPage.jsx` | F-01 |
| S2 홈 | `HomePage.jsx` | F-06 |
| S3 아이 프로필 | `ProfilePage.jsx` | F-02 |
| S4 새 이야기 | `NewStoryPage.jsx` | F-03 |
| S5 그림책 보기 | `StoryPage.jsx` | F-04, F-07 |
| S6 다녀온 뒤 기록 | `VisitPage.jsx` | F-05 |

지금은 화면 배치와 입력 칸만 있는 틀이다. API 함수는 로그인 보호에 쓰는 `GET /api/home`과 백엔드 연결 확인용 로그인(`POST /api/auth/login`)만 있다.
할 일은 각 파일의 `TODO(F-xx)` 주석에 있다. 비활성화된 버튼은 아직 구현하지 않은 기능이다.

## Vercel 배포

1. GitHub에 올린 뒤 Vercel → Add New Project → 저장소 선택 → Deploy (Vite 자동 인식, 환경 변수 없음)
2. `/api/*` 요청은 `vercel.json`의 `rewrites`로 Render 서버(`https://bombom-be.onrender.com`)에 넘긴다. 서버 주소가 바뀌면 이 값을 바꿔 다시 배포한다
