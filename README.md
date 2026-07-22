# SCHOOL LOOP

> 인증된 학교 친구들의 공간 — NEIS 학교 인증 기반, 학생들만의 진짜 순간을 나누는 소셜 공간

릴스·사진·텍스트를 하나의 흐름에서 나누고, 하루 한 번 앞뒤 카메라로 담는 **Loop**로 지금 이 순간을 공유하는 학생 전용 소셜 MVP입니다.

## ✨ 주요 기능

- **피드** — 추천 / 팔로잉 / 학교 탭으로 나뉜 타임라인, 토픽·검색 필터
- **Loop** — 하루 한 번, 앞(셀피)·뒤(풍경) 카메라로 지금을 기록하는 순간 공유 (BeReal 스타일)
- **게시물 작성** — 텍스트·이미지·영상 업로드, 좋아요·저장·댓글
- **탐색(Explore)** — 인기 게시물과 친구 발견
- **메시지** — 1:1 DM 채팅
- **알림** — 좋아요·댓글·팔로우 알림 패널
- **프로필 / 배지** — 학교 인증 배지, 프로필 관리
- **스쿨 스페이스** — 같은 학교 학생들만의 공간
- **인증 기반 로그인** — Firebase Auth (이메일·비밀번호 / Google 로그인)

## 🛠 기술 스택

| 영역 | 사용 기술 |
| --- | --- |
| 프레임워크 | [Next.js 16](https://nextjs.org) (App Router) |
| 언어 | TypeScript, React 19 |
| 스타일 | Tailwind CSS v4 |
| 백엔드 | Firebase (Auth · Firestore · Storage) |
| 폰트 | Pretendard, Geist |

> Firebase 키가 없어도 로컬 시드 데이터(`lib/seed.ts`)와 `localStorage`로 앱이 동작합니다. 로그인 기능만 비활성화됩니다.

## 🚀 시작하기

### 1. 의존성 설치

```bash
npm install
```

### 2. 환경 변수 설정 (선택)

Firebase 로그인·저장 기능을 쓰려면 `.env.local.example`을 복사해 값을 채우세요.

```bash
cp .env.local.example .env.local
```

값은 **Firebase Console → ⚙️ 프로젝트 설정 → 일반 → 내 앱 → 웹 앱(</>) → SDK 설정 및 구성**에서 발급받습니다.

```
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
```

### 3. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 열면 결과를 확인할 수 있습니다.

## 📜 스크립트

| 명령어 | 설명 |
| --- | --- |
| `npm run dev` | 개발 서버 실행 |
| `npm run build` | 프로덕션 빌드 |
| `npm run start` | 프로덕션 서버 실행 |
| `npm run lint` | ESLint 검사 |

## 📁 프로젝트 구조

```
app/                # App Router 페이지
├── page.tsx        # 메인 피드
├── explore/        # 탐색
├── messages/       # DM
├── notifications/  # 알림
├── profile/        # 프로필
├── badge/          # 학교 인증 배지
└── school-space/   # 스쿨 스페이스
components/          # UI 컴포넌트 (PostCard, LoopModal, Sidebar 등)
contexts/            # 전역 상태 (AuthContext, StoreContext)
lib/                 # firebase 초기화, 타입, 시드 데이터
```

## ☁️ 배포

[Vercel](https://vercel.com/new)에 연결하면 가장 쉽게 배포할 수 있습니다. 환경 변수에 위 `NEXT_PUBLIC_FIREBASE_*` 값을 등록하세요.

---

이 프로젝트는 학생 소셜 서비스 MVP로 제작되었습니다.
