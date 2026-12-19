# F1 Community — Pit-Wall Hub & Paddock Community

> **Formula 1 팬들을 위한 시즌 데이터 허브, 커뮤니티, 승부 예측 및 패독 오디오(Spotify) 통합 웹 · 모바일 앱**
>
> **An all-in-one Formula 1 fan platform featuring 2026 season data, community discussions, race predictions, live paddock chat, and an integrated Spotify F1 radio player — built for web, PWA, and mobile (Capacitor).**

<p align="left">
  <strong>Language:</strong>
  <a href="#-한국어">🇰🇷 한국어</a> ·
  <a href="#-english">🇺🇸 English</a>
</p>

![Next.js](https://img.shields.io/badge/Next.js-16.5-000000?style=flat-square&logo=nextdotjs)
![React](https://img.shields.io/badge/React-19.3-61DAFB?style=flat-square&logo=react&logoColor=000)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?style=flat-square&logo=typescript&logoColor=fff)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=fff)
![Supabase](https://img.shields.io/badge/Supabase-SSR_&_Auth-3FCF8E?style=flat-square&logo=supabase&logoColor=000)
![Spotify](https://img.shields.io/badge/Spotify-API_&_Web_Playback_SDK-1DB954?style=flat-square&logo=spotify&logoColor=fff)
![Capacitor](https://img.shields.io/badge/Capacitor-Android_&_iOS-119EFF?style=flat-square&logo=capacitor&logoColor=fff)

---

## 🇰🇷 한국어

### 1. 프로젝트 소개

**F1 Community**는 Formula 1 팬들이 한곳에서 **그랑프리 일정·카운트다운, 드라이버/팀/서킷 데이터, 커뮤니티 토론, 레이스 승부 예측, Spotify F1 라디오**를 즐길 수 있도록 설계한 풀스택 포트폴리오 프로젝트입니다.

- **듀얼 테마 디자인 시스템**: 화이트 모드(**Paddock Editorial** — 깔끔한 매거진 톤)와 다크 모드(**Pit Wall Carbon** — 고대비 모터스포츠 텔레메트리 톤)를 원클릭으로 전환하며, 첫 접속 시 OS 테마를 FOUC 없이 자동 반영합니다.
- **멀티플랫폼 지원**: 반응형 웹 + PWA(설치·오프라인·웹 푸시 알림) + Capacitor 기반 Android/iOS 네이티브 패키징까지 지원합니다.

---

### 2. 주요 기능

| 영역 | 세부 기능 |
| --- | --- |
| **F1 데이터 허브** | • 2026 시즌 그랑프리 캘린더, 차기 개막전 라이츠아웃 실시간 카운트다운 티커, `.ics` 캘린더 내보내기<br>• 드라이버 & 컨스트럭터 스탠딩, 상세 프로필, 팀 컬러 액센트<br>• 인터랙티브 서킷 월드맵 및 SVG 트랙 레이아웃·랩 레코드 |
| **팬 커뮤니티 & 참여** | • 카테고리별 게시판(자유 · 레이스 토론 · 뉴스 · 테크/전략), 좋아요·조회수·댓글, 게시글 내 Spotify 링크 자동 임베드<br>• 레이스 승부 예측(Predictions) & 라이브 레이스 채팅<br>• 응원 팀 플레어(Team Flair), 멤버십 플랜(Free / Pro / VIP), 관리자 콘솔(`Race Control`) |
| **인증 & 보안** | • Supabase Auth 이메일 인증(6자리 OTP & 브라우저 탭 간 자동 동기화)<br>• 회원가입 시 유출 비밀번호 검사(`/api/auth/pwned` — Have I Been Pwned API)<br>• 로그인 이메일 기억하기(**30일 슬라이딩 만료**), 유휴 세션 경고 및 자동 로그아웃 가드 |
| **Spotify F1 라디오** | • 플로팅 미니 캡슐 바 & 커스텀 F1 플레이어 카드(`⏮ 이전 · ▶/⏸ 재생 · ⏭ 다음`)<br>• **F1 라디오 카탈로그**: 서버 Client Credentials 기반 실시간 검색, 카테고리 필터(전체·트랙·플레이리스트·팟캐스트), 더 불러오기(로그인 없이 모든 방문자 이용 가능)<br>• **My Spotify**: OAuth 연동, 내 플레이리스트 불러오기, Premium 계정 대상 **Web Playback SDK** 풀재생·볼륨 제어·토큰 자동 갱신 |
| **UX & 크로스플랫폼** | • OS 시스템 자동 연동 + 원클릭 화이트/다크 테마 전환, 커스텀 F1 스크롤바<br>• 한국어 / 영어 다국어(`i18n`) 실시간 전환<br>• PWA 설치 안내, 오프라인 페이지, Web Push 알림, Capacitor Android/iOS 지원 |

---

### 3. 기술 스택

- **Frontend**: Next.js 16 (App Router, Turbopack, Cache Components), React 19, TypeScript, Tailwind CSS v4
- **Backend / Data**: Next.js Route Handlers, Supabase (`@supabase/ssr`, `@supabase/supabase-js`, Auth & PostgreSQL)
- **Audio / Media**: Spotify Web API (Client Credentials & OAuth 2.0), Spotify Embed iFrame API, Spotify Web Playback SDK
- **Mobile / PWA**: Web App Manifest, Service Worker & Push Notifications, Capacitor 9 (`android`, `ios`)

---

### 4. 트러블슈팅 & 기술적 의사결정

1. **Spotify OAuth 로컬 `127.0.0.1` 정책과 `localhost` 쿠키 불일치 해결**
   - *문제*: Spotify 보안 정책상 로컬 Redirect URI에 `localhost`가 금지되어 `127.0.0.1`만 허용되므로, `http://localhost:3000`에서 로그인을 시작하면 쿠키 도메인 불일치로 `state_mismatch` 및 세션 누락이 발생했습니다.
   - *해결*: `HMAC-SHA256` 서명 `state`와 로컬 개발 전용 `AES-256-GCM` 암호화 1회성 핸드오프(`/api/spotify/complete`)를 구현해, 콜백은 `127.0.0.1`로 안전하게 받으면서 브라우저 주소와 세션 쿠키는 `http://localhost:3000`에 그대로 유지되도록 해결했습니다. (운영 HTTPS 배포에서는 브리지 자동 비활성화)
2. **Spotify Web Playback SDK `Device not found(404)` 및 1시간 토큰 만료 대응**
   - *문제*: 기기 전환(`PUT /v1/me/player`) 직후 전파 지연으로 `404`가 발생하거나, 1시간 뒤 토큰 갱신 시 SDK 재연결로 재생이 끊기고 `playlists` API가 `401`을 반환하는 문제가 있었습니다.
   - *해결*: 기기 활성화 후 전파 대기·`/me/player/devices` 재조회·세션 자동 재연결 로직을 추가했고, `session`/`playlists` API에 공통 `refresh_token` 자동 갱신을 적용했습니다. 또한 SDK 초기화 의존성을 토큰 문자열 대신 `hasAccessToken` 불리언으로 분리해 토큰 갱신 시 재생 끊김을 제거했습니다.
3. **Windows 환경에서 트랙 전환 시 HDCP 모니터 깜빡임 해결**
   - *문제*: Spotify 임베드 `<iframe>`의 `encrypted-media` 권한으로 인해 곡 전환(`loadUri`)마다 Windows GPU의 하드웨어 DRM/HDCP 프로브가 실행되며 모니터가 깜빡였습니다.
   - *해결*: 임베드 `<iframe>` 생성 직후 `allow="autoplay; clipboard-write; encrypted-media 'none'"`을 적용하고 1회 재탐색해 Permissions Policy 단계에서 불필요한 하드웨어 DRM 프로브를 차단했습니다.
4. **FOUC 없는 듀얼 테마 & 서버리스 CDN 캐싱**
   - `<head>` 동기 인라인 스크립트(`THEME_INIT_SCRIPT`)와 CSS 변수 토큰으로 초기 렌더링 깜빡임 없이 화이트/다크 테마를 전환합니다.
   - `/api/spotify/catalog`에 `Cache-Control: public, s-maxage=600, stale-while-revalidate=300`을 적용해 서버리스 환경에서도 API 쿼터를 절약합니다.

---

### 5. 프로젝트 구조

```text
src/
├── app/
│   ├── (auth)/              # 로그인, 회원가입, 비밀번호 재설정
│   ├── (main)/              # 홈, 커뮤니티, 레이스, 드라이버, 팀, 서킷, 예측, 멤버십, 프로필
│   ├── admin/               # Race Control 관리자 대시보드
│   ├── api/
│   │   ├── auth/pwned/      # 유출 비밀번호 검사 프록시
│   │   ├── f1/live/         # F1 라이브 데이터 API
│   │   ├── push/subscribe/  # Web Push 구독 API
│   │   └── spotify/         # login, callback, complete, session, playlists, catalog
│   └── globals.css          # 라이트/다크 CSS 토큰 & 커스텀 스크롤바
├── components/              # 레이아웃(Header, RaceTickerBar, Footer), Spotify 플레이어, PWA, 공통 UI
├── features/                # 도메인별 컴포넌트·훅·서비스(auth, community, race, driver, team, circuit, predictions, pricing, admin)
├── lib/                     # Supabase 클라이언트, Spotify 유틸/SDK/OAuth, i18n, F1 시드 데이터
└── stores/                  # themeStore, localeStore, spotifyStore, flairStore, uiStore
```

---

### 6. 로컬 실행 및 환경변수 설정

#### 사전 요구사항
- Node.js 20+ 및 npm
- Supabase 프로젝트
- *(선택)* Spotify Developer App (`Web API` & `Web Playback SDK` 활성화)

#### 환경변수 (`.env.local`)

프로젝트 루트에 `.env.local` 파일을 생성하고 아래 값을 설정합니다.

```env
# Supabase (Project Settings -> Data API / API Keys)
SUPABASE_URL=https://<your-project-ref>.supabase.co
SUPABASE_PUBLISHABLE_KEY=<your-publishable-key>
SUPABASE_SECRET_KEY=<your-secret-key>
NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<your-publishable-key>

# Spotify (선택: F1 라디오 실시간 검색, OAuth 플레이리스트, Web Playback SDK)
SPOTIFY_CLIENT_ID=<your-spotify-client-id>
SPOTIFY_CLIENT_SECRET=<your-spotify-client-secret>
SPOTIFY_REDIRECT_URI=http://127.0.0.1:3000/api/spotify/callback

# Web Push (선택)
NEXT_PUBLIC_VAPID_PUBLIC_KEY=<your-vapid-public-key>
```

> **Spotify Developer Dashboard 설정 참고**
> - **Redirect URIs**에 로컬용 `http://127.0.0.1:3000/api/spotify/callback`과 운영용 `https://<your-domain>/api/spotify/callback`을 등록하세요.
> - 앱이 Development Mode인 경우 **User Management**에 테스트할 Spotify 계정 이메일을 등록해야 OAuth 로그인이 가능합니다. *(F1 라디오 실시간 카탈로그 및 링크 재생은 로그인 없이 모든 방문자가 이용 가능합니다.)*

#### 실행 명령어

```bash
# 의존성 설치
npm install

# 개발 서버 실행 (http://localhost:3000)
npm run dev

# 프로덕션 빌드 및 실행
npm run build
npm run start

# 린트 검사
npm run lint

# Capacitor 모바일 동기화 / 열기 (선택)
npm run cap:sync
npm run cap:android
npm run cap:ios
```

---

### 7. 면책 문구

본 프로젝트는 개인 포트폴리오 및 팬 커뮤니티 목적으로 제작된 **비공식 프로젝트**이며, Formula 1(F1), FIA 또는 각 컨스트럭터 팀과 공식적인 제휴 관계가 없습니다.

---
---

## 🇺🇸 English

### 1. Overview

**F1 Community** is a full-stack Formula 1 fan platform bringing together **2026 Grand Prix schedules & countdowns, driver/team/circuit telemetry, community boards, race predictions, and an integrated Spotify F1 radio player** across web, PWA, and mobile.

- **Dual-Theme Design System**: Seamlessly switches between **Paddock Editorial (Light)** and **Pit Wall Carbon (Dark)** with a single click, automatically following OS preferences on first visit without FOUC.
- **Cross-Platform Ready**: Responsive web experience + installable PWA (offline fallback & push notifications) + Capacitor Android/iOS hybrid support.

---

### 2. Key Features

| Area | Highlights |
| --- | --- |
| **F1 Data Hub** | • 2026 Grand Prix calendar, live lights-out countdown ticker, `.ics` calendar export<br>• Driver & Constructor standings, detailed profiles, team color accents<br>• Interactive circuit world map with SVG track layouts & lap records |
| **Community & Engagement** | • Categorized forum (General · Race Discussion · News · Tech/Strategy), likes, views, comments, and automatic Spotify link embeds in posts<br>• Race Predictions & Live Race Chat<br>• Team Flair badges, Membership Plans (Free / Pro / VIP), and `Race Control` Admin Console |
| **Authentication & Security** | • Supabase Auth with 6-digit email OTP verification & cross-tab auto-sync<br>• Breached password detection on signup (`/api/auth/pwned` via HIBP API)<br>• Remembered email with **30-day sliding TTL**, plus idle session timeout guard |
| **Spotify F1 Radio** | • Floating radio capsule & custom F1 Now Playing card (`⏮ Prev · ▶/⏸ Play · ⏭ Next`)<br>• **F1 Radio Catalog**: Server-side Client Credentials search, category filters (All / Tracks / Playlists / Podcasts), and pagination — available to all visitors without login<br>• **My Spotify**: OAuth 2.0 login, personal playlists, and **Web Playback SDK** full-track control for Premium accounts with automatic token refresh |
| **UX & Multi-Platform** | • One-click Light/Dark toggle (OS auto-detect, zero FOUC) & custom F1-styled scrollbars<br>• Instant Korean / English (`i18n`) switching<br>• PWA install guide, offline page, Web Push notifications, Capacitor Android/iOS scripts |

---

### 3. Tech Stack

- **Frontend**: Next.js 16 (App Router, Turbopack, Cache Components), React 19, TypeScript, Tailwind CSS v4
- **Backend / Database**: Next.js Route Handlers, Supabase (`@supabase/ssr`, `@supabase/supabase-js`, Auth & PostgreSQL)
- **Audio / Integrations**: Spotify Web API (Client Credentials & OAuth 2.0), Spotify Embed iFrame API, Spotify Web Playback SDK
- **Mobile / PWA**: Web App Manifest, Service Worker & Push Notifications, Capacitor 9 (`android`, `ios`)

---

### 4. Engineering Highlights & Troubleshooting

1. **Bridging Spotify's `127.0.0.1` Loopback OAuth Policy with `localhost:3000` Dev Sessions**
   - *Challenge*: Spotify disallows `http://localhost` as an OAuth Redirect URI (requiring `127.0.0.1`), which breaks `httpOnly` cookie sharing when developing on `http://localhost:3000`.
   - *Solution*: Implemented `HMAC-SHA256` signed OAuth `state` + a dev-only `AES-256-GCM` encrypted, single-use loopback handoff endpoint (`/api/spotify/complete`) with end-to-end CSRF nonce verification. Automatically disabled in production HTTPS deployments.
2. **Eliminating Spotify Web Playback SDK `Device not found (404)` & Token-Refresh Drops**
   - *Challenge*: Calling `/me/player/play` immediately after `/me/player` transfer caused `404` propagation errors; rotating access tokens after 1 hour triggered SDK reconnects and `401` playlist responses.
   - *Solution*: Added transfer propagation backoff, `/me/player/devices` lookup, automatic stale-device reconnection, shared `refresh_token` handling across both `/api/spotify/session` and `/api/spotify/playlists`, and decoupled SDK initialization from rotating token strings.
3. **Preventing Windows HDCP Monitor Flicker on Track Changes**
   - *Challenge*: Spotify's Embed iframe triggered Windows GPU HDCP/EME hardware DRM probing on every `loadUri()` track switch.
   - *Solution*: Enforced `allow="autoplay; clipboard-write; encrypted-media 'none'"` on the embed iframe with a one-time navigation refresh so Permissions Policy cleanly blocks EME probes before touching GPU drivers.
4. **Zero-FOUC Theming & Serverless CDN Caching**
   - Pre-hydration inline script (`THEME_INIT_SCRIPT`) + semantic CSS variables prevent light/dark flash on load.
   - Added `Cache-Control: public, s-maxage=600, stale-while-revalidate=300` to `/api/spotify/catalog` for resilient CDN caching on serverless platforms.

---

### 5. Project Structure

```text
src/
├── app/
│   ├── (auth)/              # Login, signup, password recovery
│   ├── (main)/              # Home, community, races, drivers, teams, circuits, predictions, pricing, profile
│   ├── admin/               # Race Control admin console
│   ├── api/
│   │   ├── auth/pwned/      # Breached password check proxy
│   │   ├── f1/live/         # Live F1 data endpoint
│   │   ├── push/subscribe/  # Web Push subscription endpoint
│   │   └── spotify/         # login, callback, complete, session, playlists, catalog
│   └── globals.css          # Light/Dark CSS tokens & custom scrollbars
├── components/              # Layout chrome, Spotify player, PWA controls, shared UI
├── features/                # Domain modules (auth, community, race, driver, team, circuit, predictions, pricing, admin)
├── lib/                     # Supabase clients, Spotify utils/SDK/OAuth, i18n, F1 seed data
└── stores/                  # themeStore, localeStore, spotifyStore, flairStore, uiStore
```

---

### 6. Getting Started

#### Prerequisites
- Node.js 20+ and npm
- A Supabase project
- *(Optional)* A Spotify Developer App with **Web API** and **Web Playback SDK** enabled

#### Environment Variables (`.env.local`)

Create a `.env.local` file in the project root:

```env
# Supabase (Project Settings -> Data API / API Keys)
SUPABASE_URL=https://<your-project-ref>.supabase.co
SUPABASE_PUBLISHABLE_KEY=<your-publishable-key>
SUPABASE_SECRET_KEY=<your-secret-key>
NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<your-publishable-key>

# Spotify (Optional: live F1 catalog search, OAuth playlists, Web Playback SDK)
SPOTIFY_CLIENT_ID=<your-spotify-client-id>
SPOTIFY_CLIENT_SECRET=<your-spotify-client-secret>
SPOTIFY_REDIRECT_URI=http://127.0.0.1:3000/api/spotify/callback

# Web Push (Optional)
NEXT_PUBLIC_VAPID_PUBLIC_KEY=<your-vapid-public-key>
```

> **Spotify Developer Dashboard Notes**
> - Add `http://127.0.0.1:3000/api/spotify/callback` (local) and `https://<your-domain>/api/spotify/callback` (production) under **Redirect URIs**.
> - While the Spotify app is in Development Mode, add test accounts under **User Management** to use OAuth (**My Spotify**). The **F1 Radio** catalog and **Custom URL** tabs work for all visitors without OAuth login.

#### Scripts

```bash
# Install dependencies
npm install

# Run local dev server (http://localhost:3000)
npm run dev

# Production build & start
npm run build
npm run start

# Lint check
npm run lint

# Capacitor mobile sync & native IDE launch (optional)
npm run cap:sync
npm run cap:android
npm run cap:ios
```

---

### 7. Disclaimer

This is an **unofficial fan portfolio project** and is not associated in any way with Formula 1, the FIA, or any Formula 1 constructor team.
