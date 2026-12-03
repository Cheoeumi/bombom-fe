# 작업 기록

## 2026-12-04 Vercel 배포와 백엔드 주소 연결 (#10)

- 배포 URL: https://bombom-nine.vercel.app/ (Vercel 프로젝트 `bombom`, `main` 브랜치)
- 비공개 조직 저장소는 Vercel Hobby로 배포할 수 없어 저장소를 Public으로 변경
- `vercel.json`의 API 주소를 임시값에서 `https://bombom-be.onrender.com`으로 변경
- 확인: 배포 URL의 시작 화면, 경로 직접 접속. Render 서버를 직접 호출해 헬스 체크 200, 로그인 200, 로그아웃 204, 로그인 전·로그아웃 후 `/api/home` 401
- 확인하지 못함: Vercel을 거친 `/api` 호출과 세션 쿠키(재배포 후 확인), 화면에서 로그인(F-01 미구현)
- 남은 것: 백엔드에 `GET /api/home`이 아직 없어 로그인 후 404. 구현 전에는 로그인해도 다음 화면으로 갈 수 없음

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
