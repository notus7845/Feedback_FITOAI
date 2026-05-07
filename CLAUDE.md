# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# nvm 활성화 (새 터미널마다 필요, ~/.bashrc에 자동 추가됨)
export NVM_DIR="$HOME/.nvm" && \. "$NVM_DIR/nvm.sh"

# Development
npm run dev        # Start dev server at http://localhost:3000
npm run build      # Production build
npm run lint       # ESLint via next lint

# Type checking
npx tsc --noEmit
```

> **WSL note:** Node.js는 nvm으로 WSL 네이티브 설치 (`~/.nvm/versions/node/v20.x.x`).
> Windows npm/node (`/mnt/c/Program Files/nodejs/`) 는 UNC 경로 문제로 사용 불가.
> 새 터미널에서 `node -v`가 Windows 버전을 가리키면 위의 nvm 활성화 명령을 먼저 실행.

## Architecture

### Auth flow

`pages/index.tsx`가 `useSession()`으로 세션 상태를 확인한다. 미로그인이면 `GoogleLogin` 컴포넌트(Google OAuth 버튼)를 표시하고, 로그인 완료 시 위자드 단계로 진입한다. 인증은 `pages/api/auth/[...nextauth].ts` (NextAuth + Google Provider)가 처리한다.

### Wizard flow (single page, client-side state)

`pages/index.tsx` owns all state and renders one step at a time. Steps advance linearly 1→2→3→success. State shape:

```ts
{ step: 1|2|3, tea: string, scores: Scores, submitted: boolean }
```

`email`은 `session.user.email`에서 직접 읽으므로 별도 state가 없다. Each step component receives the data it needs plus `onNext` / `onBack` callbacks. No global state library — pure prop drilling is intentional given the linear flow.

### Component responsibilities

- **GoogleLogin** — Google OAuth 로그인 버튼. `signIn('google')` 호출만 담당.
- **ProgressBar** — purely presentational, driven by `currentStep` prop (1–3)
- **TeaSelector** — local selection state; emits the tea *name string* (not ID) to parent. `showBack={false}` at step 1.
- **RadarSurvey** — receives `scores: Scores` + `onChange`; parent owns the scores so Review step can display them. The `Scores` type is exported from this file and re-used throughout.
- **ReviewSubmit** — calls `POST /api/submit`; handles loading/error/duplicate states inline. Shows `email` from session (passed as prop).

### API route (`pages/api/submit.ts`)

Single endpoint. `getServerSession`으로 서버 측에서 email을 추출(클라이언트 위변조 불가) → validates payload → duplicate check → save to Firebase RTDB. The duplicate check (`hasRecentSubmission`) is fail-open: if the read fails, the submission proceeds.

### Firebase integration (`lib/firebase.ts`)

- Uses service account credentials (google-auth-library) to get an access token for Firebase RTDB REST API.
- `FIREBASE_PRIVATE_KEY` must have literal `\n` escape sequences in the env var; the lib does `.replace(/\\n/g, '\n')` at runtime.
- Submissions are stored under `/submissions` in Realtime Database. Each document includes a `timestamp` (epoch ms) field used for the 24-hour duplicate query (ordered by `email`).

## Styling conventions

Tailwind utility classes are used everywhere. Two custom color scales are defined in `tailwind.config.js`:
- `sage-{50–900}` — primary green palette
- `cream-{50–400}` — background/warm tones

Reusable UI patterns are defined as `@layer components` in `styles/globals.css`:
- `.btn-primary` — full-width CTA button
- `.step-card` — white rounded card with border
- `.tea-card` / `.tea-card.selected` — selectable card with checked state
- `.range-slider` — cross-browser styled `<input type="range">` using a CSS `--progress` custom property for the fill gradient

## Environment variables

Copy `.env.local.example` → `.env.local` and fill in all values.

### Firebase Realtime Database

| Variable | Description |
| --- | --- |
| `FIREBASE_CLIENT_EMAIL` | `client_email` from service account JSON |
| `FIREBASE_PRIVATE_KEY` | `private_key` from service account JSON (keep `\n` escapes) |
| `FIREBASE_DATABASE_URL` | Realtime Database URL (Firebase 콘솔에서 확인) |

### Google OAuth (NextAuth)

| Variable | Description |
| --- | --- |
| `GOOGLE_CLIENT_ID` | Google Cloud Console → OAuth 2.0 클라이언트 ID |
| `GOOGLE_CLIENT_SECRET` | Google Cloud Console → 클라이언트 보안 비밀번호 |
| `NEXTAUTH_SECRET` | `openssl rand -base64 32` 으로 생성 |
| `NEXTAUTH_URL` | 로컬: `http://localhost:3000` / 배포 시 실제 URL |
