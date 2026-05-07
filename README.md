# FITOAI — 개인 맞춤 블렌딩 티 피드백 앱

FITOAI 제품을 시음한 고객이 Google 계정으로 로그인해 차 경험을 평가하고 원하는 블렌딩 요구사항을 제출하는 웹 앱입니다. 수집된 데이터는 Firebase Realtime Database에 저장되어 맞춤 블렌딩에 활용됩니다.

---

## 주요 기능

- **Google OAuth 로그인** — 별도 회원가입 없이 Google 계정으로 인증
- **4단계 위자드 UI** — 단계별로 차를 선택하고, 경험을 평가하고, 희망 사항을 입력
- **레이더 차트 시각화** — 6가지 감각 항목(향·맛·단맛·상쾌함·바디감·여운)을 시각적으로 표현
- **중복 제출 방지** — 동일 계정으로 24시간 이내 재제출 차단
- **Firebase 저장** — 서버 측에서 이메일을 검증하고 안전하게 저장

---

## 설문 흐름

```
로그인 → 1단계: 티 선택 → 2단계: 경험 평가 → 3단계: 희망 블렌딩 설정 → 4단계: 최종 확인 & 제출 → 완료
```

| 단계 | 내용 |
|------|------|
| **1단계** | 5종 FITOAI 티 중 시음한 제품 선택 (릴렉스 민트, 캄 캐모마일, 포커스 허브, 에너자이즈 그린, 슬립웰 라벤더) |
| **2단계** | 지금 마신 차의 감각 평가 — 6개 항목을 1–10점 슬라이더로 입력, 레이더 차트로 실시간 확인 |
| **3단계** | 내가 원하는 블렌딩 프로필 설정 — 희망 향미 강도, 음용 목적(릴랙스·집중력·활력 등), 선호 향미 계열, 카페인 선호도 |
| **4단계** | 경험 vs 희망 프로필 비교 레이더 차트 확인 후 제출 |

---

## 기술 스택

| 분류 | 기술 |
|------|------|
| 프레임워크 | Next.js 14 (Pages Router) + TypeScript |
| 인증 | NextAuth.js v4 (Google OAuth Provider) |
| 데이터베이스 | Firebase Realtime Database (REST API) |
| 차트 | Recharts (RadarChart) |
| 스타일 | Tailwind CSS (커스텀 `sage` / `cream` 컬러 팔레트) |
| 배포 | Vercel |

---

## 로컬 개발 환경 설정

### 사전 준비

- Node.js v20 (nvm 권장)
- Firebase 프로젝트 (Realtime Database 활성화)
- Google Cloud Console OAuth 2.0 클라이언트

### 1. 저장소 클론 및 의존성 설치

```bash
git clone <repo-url>
cd Feedback_FITOAI
npm install
```

### 2. 환경 변수 설정

```bash
cp .env.local.example .env.local
```

`.env.local` 파일을 열고 아래 값을 채워넣습니다.

| 변수 | 설명 |
|------|------|
| `FIREBASE_CLIENT_EMAIL` | Firebase 서비스 계정의 `client_email` |
| `FIREBASE_PRIVATE_KEY` | Firebase 서비스 계정의 `private_key` (`\n` 그대로 유지) |
| `FIREBASE_DATABASE_URL` | Firebase Realtime Database URL |
| `GOOGLE_CLIENT_ID` | Google Cloud Console OAuth 클라이언트 ID |
| `GOOGLE_CLIENT_SECRET` | Google Cloud Console OAuth 클라이언트 시크릿 |
| `NEXTAUTH_SECRET` | `openssl rand -base64 32` 으로 생성한 랜덤 키 |
| `NEXTAUTH_URL` | 로컬: `http://localhost:3000` |

> **WSL 사용자:** nvm으로 설치된 Node.js를 사용해야 합니다.
> 새 터미널에서 `node -v`가 Windows 경로를 가리키면 아래 명령을 먼저 실행하세요.
> ```bash
> export NVM_DIR="$HOME/.nvm" && \. "$NVM_DIR/nvm.sh"
> ```

### 3. 개발 서버 실행

```bash
npm run dev
# http://localhost:3000 에서 확인
```

### Google OAuth 리디렉션 URI 설정

Google Cloud Console → API 및 서비스 → 사용자 인증 정보 → OAuth 클라이언트에서
승인된 리디렉션 URI에 아래를 추가합니다.

```
http://localhost:3000/api/auth/callback/google
```

---

## 프로젝트 구조

```
pages/
  index.tsx              # 메인 페이지 — 모든 상태 관리 및 단계 렌더링
  api/
    submit.ts            # 제출 API — 인증 검증 + Firebase 저장
    auth/[...nextauth].ts # NextAuth 인증 핸들러

components/
  GoogleLogin.tsx        # Google 로그인 버튼
  ProgressBar.tsx        # 단계 진행 표시바 (순수 표현 컴포넌트)
  TeaSelector.tsx        # 1단계: 티 선택
  RadarSurvey.tsx        # 2단계: 차 경험 평가 (레이더 차트 + 슬라이더)
  RequirementSurvey.tsx  # 3단계: 희망 블렌딩 요구사항 입력
  ReviewSubmit.tsx       # 4단계: 최종 확인 및 제출
  SuccessScreen.tsx      # 제출 완료 화면

lib/
  firebase.ts            # Firebase RTDB REST API 연동 (서비스 계정 인증)

styles/
  globals.css            # Tailwind 레이어 — 공통 컴포넌트 클래스 정의
```

---

## 데이터 구조

Firebase Realtime Database의 `/submissions` 경로에 아래 형태로 저장됩니다.

```json
{
  "email": "user@example.com",
  "tea": "Relax Mint Tea",
  "experience": {
    "aroma": 7,
    "taste": 6,
    "sweetness": 5,
    "freshness": 8,
    "body": 4,
    "aftertaste": 6
  },
  "requirements": {
    "aroma": 9,
    "taste": 8,
    "sweetness": 4,
    "freshness": 7,
    "body": 6,
    "aftertaste": 7,
    "purposes": ["relax", "sleep"],
    "flavors": ["floral", "herbal"],
    "caffeine": "none"
  },
  "created_at": "2024-01-01T12:00:00.000Z",
  "timestamp": 1704110400000
}
```

---

## 주요 명령어

```bash
npm run dev      # 개발 서버 시작 (http://localhost:3000)
npm run build    # 프로덕션 빌드
npm run lint     # ESLint 검사
npx tsc --noEmit # 타입 검사
```
