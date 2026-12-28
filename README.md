# F1 Community — Pit-Wall Hub & Paddock Community

> **1950–2027 F1 역대 캘린더·순위·규정 아카이브, 커뮤니티, 승부 예측, 토스페이먼츠 멤버십, F1 무전·글로벌 라디오 & Spotify 통합 웹 · 모바일 앱**
>
> **An all-in-one Formula 1 fan platform featuring 1950–2027 race calendar, standings & FIA regulations archives, 2026 11-team/22-driver grid, community boards, predictions, Toss Payments membership, OpenF1 team radio, live global radio, and Spotify F1 playback — built for web, PWA, and mobile (Capacitor).**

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

**F1 Community**는 Formula 1 팬들이 한곳에서 **1950년 초대 시즌부터 2027년 차기 시즌까지의 역대 캘린더·순위·FIA 규정 아카이브, 2026 11개 팀/22명 드라이버 데이터, 커뮤니티 토론, 승부 예측, F1 팀 무전·글로벌 라디오·Spotify 패독 오디오**를 즐길 수 있도록 설계한 풀스택 웹 · 모바일 프로젝트입니다.

- **듀얼 테마 디자인 시스템**: 화이트 모드(**Paddock Editorial** — 깔끔한 매거진 톤)와 다크 모드(**Pit Wall Carbon** — 고대비 모터스포츠 텔레메트리 톤)를 원클릭으로 전환하며, 첫 접속 시 OS 테마를 FOUC 없이 자동 반영합니다.
- **멀티플랫폼 & 보안 중심 아키텍처**: 반응형 웹 + PWA(모바일/데스크톱 설치·오프라인·웹 푸시 알림) + Capacitor Android/iOS 패키징, 그리고 Next.js 16 `proxy.ts` 기반 지역 검증·CSP·SSRF/CSRF/Rate Limit 방어까지 갖추었습니다.

---

### 2. 주요 기능

| 영역 | 세부 기능 |
| --- | --- |
| **F1 아카이브 & 데이터 허브** | • **F1 입문 가이드 (`/guide`)**: F1 개요·일반/스프린트 주말·예선(Q1–Q3)·드라이버 성장 사다리(카트→F1), TV 중계 그래픽·T-캠·깃발 5종·팀/피트크루 역할, 피렐리 C1~C6 타이어 & 피트 전략 6종, 머신 해부·드라이버 방염장비, 필수 용어 42선 검색 사전<br>• **F1 역사 · 사고 · 자동차사 (`/history`)**: 1906–2026 F1 8개 시대사 & 36대 사건 연표, 10년별 사망 추이 차트·핵심 사고 39건·역대 추모 전체 명단(1952–2015, 52명) 및 안전 유산, 1769–2026+ 자동차 7단계 동력원·7단계 차체 디자인·세계/한국 30대 발명 연표 & F1→양산차 12대 기술 전이<br>• **역대 캘린더 (`/races`)**: 1950–2027 총 78개 시즌 10년별 연대 탐색, 월간 인터랙티브 달력, 목록, 역대 시즌 표, **1→최종전 순서 구글 지도·세계 투어 경로(누적 이동 거리·지구 둘레 환산·자동 투어 재생)**, 주말 상세(`/races/[id]`) 서킷 맵·로고·섹터 구분, OpenF1 GP 타이어 전략·랩타임 비교·레이스 컨트롤 텔레메트리, `.ics` 캘린더 내보내기<br>• **순위 · 기록 (`/standings`)**: 1950–2026 10년별 WDC/WCC 챔피언 검색 아카이브, 역대 통산 기록 명예의 전당(WDC·우승·폴·포디움·패스티스트 랩·최다 출전·WCC·전설의 기네스 대기록 12선), 시즌별 드라이버·컨스트럭터·24라운드 전 경기 결과(Jolpica F1 API + 내장 폴백)<br>• **FIA 공식 전체 규정집 & 변천사 (`/regulations`)**: 6대 분야 35개 공식 규정(경기 운영·주행 매너/추월·피트/타이어·실격 직결 검차·파워유닛/안전·예산 상한/라이선스) 및 핵심 규정 강조/필터, 공식 깃발 10종 전체·페널티·슈퍼라이선스 벌점, 1950–2026 타임라인, 2025 vs 2026 대개편 비교, 단축 레이스 배점·PU 할당·ATR 풍동 핸디캡 비율표, 엔진·포인트·안전 변천사, 금지된 전설의 기술 11선<br>• **2026 그리드 · 상세 프로필 · 라이브 · 판타지 · 아케이드**: **실시간 레이스 세컨드 스크린(`/live`)** (22대 타이밍 타워·타이어·섹터·레이스 컨트롤 + 워치 파티 채팅), **F1 판타지 리그(`/fantasy`)** ($100M 예산 5드라이버+2팀·2x 터보·부스터 칩), **스타트 반응속도(ms) & F1 20문 퀴즈(`/arcade`)**, **1:1 비교 · 팀메이트 H2H · 2026–2028 계약/이적 시장(`/compare`)**, **우승 시뮬레이터(`/simulator`)**, **헤더 `Ctrl+K` 통합 검색**, **플랫폼 자동 분기 알림(앱: 휴대폰 푸시 / 웹: 이메일 30분 전 알림)**, **유저 업적 뱃지 8종 & 원클릭 커뮤니티 공유**, 11개 팀·22명 드라이버 상세 프로필 및 27개 GPS 서킷 비주얼라이저 |
| **커뮤니티 · 패독 라운지 · 관리자** | • **네이버 카페형 커뮤니티 (`/community`)**: 좌측 고정 카페 사이드바(`카페정보`/`나의활동` 탭·게시판 트리), **목록형/카드형/앨범형 보기 전환·공지 숨기기·페이지네이션·하단 범위 검색**, 한/영 자동 전환 필독 공지, 이미지 첨부·좋아요·신고·Spotify 자동 임베드, **실시간 FIA/F1/팀/드라이버/스폰서 RSS 뉴스 속보(`/api/f1/news`, 한국어 자동 번역·캐싱) & 관리자 원클릭 공지 게시**<br>• **패독 라운지 (`/lounge`) & 유저 소통**: **14개 실시간 멀티 채팅방**(오픈 3개 + 11개 컨스트럭터 팬 라운지), **1:1 다이렉트 메시지(DM)**, **공개 유저 프로필(`/users/[id]`)**, **댓글 답글(대댓글)·`@멘션`·DM 실시간 알림 벨(🔔)**, **DB 연동 실시간 팬 투표** · 레이스 승부 예측(Predictions) · 오늘의 드라이버(DOTD)<br>• 멤버십 플랜(Free / Pro / VIP) & **지역 자동 분기 결제**(🇰🇷 한국 **토스페이먼츠 KRW** · 🌍 해외 **Paddle Billing USD** 오버레이 + HMAC 웹훅)<br>• `Race Control` 관리자 콘솔(회원·결제·모더레이션·예측 채점·순위·감사 로그·Supabase 에러/Advisor 실시간 진단·**웹 푸시 즉시 발송**) |
| **F1 무전 · 라디오 · Spotify** | • **라디오 허브 (`/radio`)**: OpenF1 기반 실제 드라이버-레이스 엔지니어 팀 무전(`/api/f1/team-radio`) + 글로벌/한국 실시간 인터넷 라디오(`/api/radio/*`, SSRF 검증 스트림 프록시)<br>• **Spotify F1 플레이어**: **글래스모피즘 플로팅 미니 캡슐(3바 이퀄라이저·라디오 음소거·모바일 원형 FAB)** & 통합 컬러 테마 플레이어 카드, 로그인 없는 실시간 F1 카탈로그 검색, OAuth 연동 **My Spotify** 플레이리스트 및 Premium **Web Playback SDK** 풀재생 |
| **인증 & 보안** | • Supabase Auth 이메일 인증(6자리 OTP & 탭 간 자동 동기화), Google/카카오 지역 인식 OAuth, **Web3 암호화폐 지갑 로그인(Ethereum SIWE · Solana SIWS) 및 모바일 앱 연동용 이메일/비밀번호 연결**, 유출 비밀번호 검사(`/api/auth/pwned`), 30일 이메일 기억하기 및 유휴 세션 자동 로그아웃<br>• `proxy.ts` + `/api/geo` 기반 **HMAC-SHA256 서명 지역 검증(`f1-geo`, IP 해시 바인딩)** 및 관리자 경로 경계 보호(`ADMIN_KOREA_ONLY` 옵션)<br>• CSP·HSTS·보안 헤더(`next.config.ts`), SSRF 방어(DNS/사설 IP/포트 차단), CSRF 동일 출처 검증(`Origin`/`Referer`/`Sec-Fetch-Site`), API Rate Limit, 오픈 리다이렉트 방어 |
| **UX & 크로스플랫폼** | • 통합 고정 최상단바(GP 티커 + 헤더) · 그룹형 드롭다운 데스크톱 네비게이션 & 모바일 전용 드로어·하단 탭 메뉴<br>• OS 시스템 자동 연동 화이트/다크 테마, **전 지역 상시 한국어/영어(`EN / KO`) 실시간 전환**<br>• 데스크톱·모바일 Chrome PWA 원클릭 설치 + Android 네이티브 APK(`/downloads/F1Community.apk`, GitHub Actions 자동 빌드), 오프라인 페이지, Web Push 알림, Capacitor 9 Android/iOS 지원 |

---

### 3. 기술 스택

- **Frontend**: Next.js 16 (App Router, Turbopack, Cache Components, `proxy.ts`), React 19, TypeScript 6, Tailwind CSS v4
- **Backend / Data / Payments**: Next.js Route Handlers, Supabase (`@supabase/ssr`, `@supabase/supabase-js`, Auth & PostgreSQL), Toss Payments API, Jolpica Ergast F1 API, OpenF1 API
- **Audio / Maps**: Spotify Web API & Web Playback SDK, RadioBrowser API & SSRF-hardened Audio Proxy, Google Maps JS API
- **Mobile / PWA**: Web App Manifest, Service Worker & Web Push, Capacitor 9 (`android`, `ios`)

---

### 4. 트러블슈팅 & 기술적 의사결정

1. **Spotify OAuth 로컬 `127.0.0.1` 정책과 `localhost` 쿠키 불일치 해결**
   - *문제*: Spotify 보안 정책상 로컬 Redirect URI에 `localhost`가 금지되어 `127.0.0.1`만 허용되므로, `http://localhost:3000`에서 로그인을 시작하면 쿠키 도메인 불일치로 `state_mismatch` 및 세션 누락이 발생했습니다.
   - *해결*: `HMAC-SHA256` 서명 `state`와 로컬 개발 전용 `AES-256-GCM` 암호화 1회성 핸드오프(`/api/spotify/complete`)를 구현해, 콜백은 `127.0.0.1`로 안전하게 받으면서 브라우저 주소와 세션 쿠키는 `http://localhost:3000`에 유지되도록 해결했습니다. (운영 HTTPS 배포에서는 자동 비활성화)
2. **Spotify Web Playback SDK `Device not found(404)` 및 1시간 토큰 만료 대응**
   - *문제*: 기기 전환(`PUT /v1/me/player`) 직후 전파 지연으로 `404`가 발생하거나, 1시간 뒤 토큰 갱신 시 SDK 재연결로 재생이 끊기고 `playlists` API가 `401`을 반환했습니다.
   - *해결*: 기기 활성화 후 전파 대기·`/me/player/devices` 재조회·세션 자동 재연결 로직을 추가했고, `session`/`playlists` API에 공통 `refresh_token` 자동 갱신과 `hasAccessToken` 기반 SDK 의존성 분리를 적용했습니다.
3. **Windows 환경 트랙 전환 시 HDCP 모니터 깜빡임 해결**
   - *문제*: Spotify 임베드 `<iframe>`의 `encrypted-media` 권한으로 인해 곡 전환(`loadUri`)마다 Windows GPU의 하드웨어 DRM/HDCP 프로브가 실행되며 화면이 깜빡였습니다.
   - *해결*: 임베드 `<iframe>` 생성 직후 `allow="autoplay; clipboard-write; encrypted-media 'none'"`을 적용하고 1회 재탐색해 Permissions Policy 단계에서 불필요한 DRM 프로브를 차단했습니다.
4. **프록시 지역 위변조 방지 & 공개 API CDN 캐싱 양립**
   - *문제*: 클라이언트 쿠키·헤더 스푸핑으로 지역 제한/언어 판별을 우회할 수 있었고, 모든 응답에 `Set-Cookie`를 붙이면 공개 F1 아카이브 API의 CDN 캐싱(`s-maxage`)이 무력화될 우려가 있었습니다.
   - *해결*: 호스팅 플랫폼별 신뢰 헤더(`TRUSTED_PROXY_PROVIDER`/Vercel)만 채택해 IP 해시 바인딩 `HMAC-SHA256` `httpOnly` 쿠키(`f1-geo`)를 발급하고, 공개 캐시 API(`/api/f1/races`, `/api/f1/standings`, `/api/radio/*`)에서는 `Set-Cookie`를 생략해 보안과 엣지 캐싱을 모두 확보했습니다.
5. **역대 F1 아카이브(1950–2027) 폴백 설계 & 레이스 컨디션 방어**
   - 외부 Jolpica API 지연·장애 시에도 1950–2027 78개 시즌 캘린더·순위 아카이브가 깨지지 않도록 내장 압축 튜플 아카이브 폴백과 `AbortController` + 요청 시퀀스 가드를 적용했습니다.

---

### 5. 프로젝트 구조

```text
src/
├── app/
│   ├── (auth)/              # 로그인(이메일/OAuth/Web3), 회원가입, 비밀번호 재설정
│   ├── (main)/              # 홈, 입문 가이드(/guide), 역사(/history), 커뮤니티(/community), 패독 라운지(/lounge), 공개 프로필(/users/[id]), 레이스(1950-2027), 순위(1950-2026), 규정(1950-2026), 드라이버, 팀, 서킷, 예측, 라디오, 멤버십, 프로필
│   ├── admin/               # Race Control 관리자 대시보드
│   ├── api/
│   │   ├── admin/logs/      # 관리자 감사 로그 API
│   │   ├── auth/pwned/      # 유출 비밀번호 검사 프록시
│   │   ├── f1/              # live, news(실시간 RSS), entity-image(투자자/로고), races(1950-2027), standings(1950-2026), team-radio·circuit-telemetry(OpenF1)
│   │   ├── geo/             # 서버 서명 지역 검증 API
│   │   ├── payments/        # 토스페이먼츠 prepare, confirm, cancel, history
│   │   ├── push/subscribe/  # Web Push 구독 API
│   │   ├── radio/           # countries, stations, stream(SSRF 검증 프록시)
│   │   └── spotify/         # login, callback, complete, session, playlists, catalog
│   └── globals.css          # 라이트/다크 CSS 토큰 & 커스텀 스크롤바
├── components/              # 레이아웃(Header, Navigation, NotificationBell, RaceTickerBar, Footer), Capacitor 브릿지, Spotify 플레이어, PWA, 공통 UI
├── features/                # 도메인 모듈(auth, community, social, live, race, standings, regulations, guide, history, driver, team, circuit, predictions, radio, payments, pricing, admin)
├── lib/                     # Supabase, security(geo/guards/ssrf), audit, Spotify, i18n, F1 시드 데이터
├── proxy.ts                 # Next.js 16 프록시 (HMAC 지역 검증, Supabase 세션 갱신, 관리자 경계 보호)
└── stores/                  # themeStore, localeStore, spotifyStore, flairStore, uiStore
android/                     # Capacitor 9 Android 네이티브 래퍼 프로젝트 (SystemBars CSS 인셋, 다크 F1 스플래시)
.github/workflows/           # build-android-apk.yml (Node 24 + JDK 21 기반 APK 빌드 & GitHub Releases 배포)
```

---

### 6. 로컬 실행 및 환경변수 설정

#### 사전 요구사항
- Node.js 20+ 및 npm *(Capacitor 9 CLI 사용 시 Node.js 24+ 권장)*
- Supabase 프로젝트
- *(선택)* Spotify Developer App (`Web API` & `Web Playback SDK` 활성화), Toss Payments 테스트 키, Google Maps JS API 키

#### 환경변수 (`.env.local`)

프로젝트 루트에 `.env.local` 파일을 생성하고 아래 값을 설정합니다.

```env
# Supabase (Project Settings -> Data API / API Keys)
SUPABASE_URL=https://<your-project-ref>.supabase.co
SUPABASE_PUBLISHABLE_KEY=<your-publishable-key>
SUPABASE_SECRET_KEY=<your-secret-key>
SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>
NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<your-publishable-key>

# Security & Geo (운영 환경 권장)
GEO_SIGNING_SECRET=<32+ char random secret>
TRUSTED_PROXY_PROVIDER=vercel # vercel | cloudflare | cloudfront (미설정 시 자동 감지)
ADMIN_KOREA_ONLY=false        # true 설정 시 프로덕션 /admin 한국 외 지역 차단

# Spotify (선택: F1 라디오 실시간 검색, OAuth 플레이리스트, Web Playback SDK)
SPOTIFY_CLIENT_ID=<your-spotify-client-id>
SPOTIFY_CLIENT_SECRET=<your-spotify-client-secret>
SPOTIFY_REDIRECT_URI=http://127.0.0.1:3000/api/spotify/callback

# Toss Payments (선택: 멤버십 실결제/테스트 결제)
NEXT_PUBLIC_TOSS_CLIENT_KEY=<your-toss-client-key>
TOSS_SECRET_KEY=<your-toss-secret-key>

# Google Maps, YouTube Data API v3 & Web Push (선택)
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=<your-google-maps-key>
YOUTUBE_API_KEY=<your-youtube-data-api-v3-key> # 설정 시 /races/[id]에서 @Formula1 공식 하이라이트·라이브 자동 로드
NEXT_PUBLIC_VAPID_PUBLIC_KEY=<your-vapid-public-key>

# Android APK 배포 URL (선택: 미설정 시 /downloads/F1Community.apk 사용)
# Git 바이너리 비대화를 피하려면 GitHub Actions로 Releases에 배포 후 아래 URL 지정 권장
NEXT_PUBLIC_ANDROID_APK_URL=https://github.com/<owner>/<repo>/releases/latest/download/F1Community.apk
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

# 타입 체크 & 린트 검사
npx tsc --noEmit
npm run lint

# 프로덕션 빌드 및 실행
npm run build
npm run start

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

**F1 Community** is a full-stack Formula 1 fan platform combining **1950–2027 race calendar, standings & FIA regulations archives, the 2026 11-team / 22-driver grid, community discussions, race predictions, Toss Payments memberships, OpenF1 team radio, live global radio, and an integrated Spotify F1 player** across web, PWA, and mobile.

- **Dual-Theme Design System**: Seamlessly switches between **Paddock Editorial (Light)** and **Pit Wall Carbon (Dark)** with a single click, automatically following OS preferences on first visit without FOUC.
- **Cross-Platform & Security-First**: Responsive web + installable PWA (desktop/mobile install, offline fallback & Web Push) + Capacitor Android/iOS support, hardened with Next.js 16 `proxy.ts` signed geolocation, CSP, and SSRF/CSRF/rate-limit guards.

---

### 2. Key Features

| Area | Highlights |
| --- | --- |
| **F1 Archives & Data Hub** | • **F1 Basics & Fan Guide (`/guide`)**: Championship overview, standard vs Sprint weekends, Q1–Q3 qualifying, driver career ladder, TV broadcast & T-cam guide, flags & 20-crew team roles, Pirelli C1–C6 tyres & 6 pit strategies, car anatomy & 5G driver gear, and searchable 42-term glossary<br>• **F1 History, Accidents & Auto Heritage (`/history`)**: 8 F1 eras & 36-event chronology (1906–2026), decade fatality chart, 39 landmark accidents/survivals & complete 1952–2015 memorial roll (52 drivers) with safety legacies, plus 1769–2026+ 7-stage powertrain/body evolution, 30 world & Korean auto inventions & 12 F1-to-road tech transfers<br>• **Calendar Archive & World Route (`/races`)**: Complete 78-season (1950–2027) decade explorer, monthly calendar, list view, **R1→Finale ordered Google Maps & World Tour route (cumulative distance, Earth-circumference metrics & playback)**, Weekend Details (`/races/[id]`) circuit map with logo & sector highlights, OpenF1 tyre strategy / lap-pace / Race Control telemetry, and `.ics` export<br>• **Standings & Results (`/standings`)**: Searchable 1950–2026 decade WDC/WCC archive, All-Time F1 Records Hall of Fame (WDC, wins, poles, podiums, fastest laps, GP starts, WCC & 12 milestone records), plus season driver, constructor, and full 24-round race results (Jolpica F1 API + built-in fallback)<br>• **FIA Complete Regulations & History (`/regulations`)**: All 35 official FIA rules across 6 chapters (sporting, driving standards, pit/tyres, auto-DSQ scrutineering, technical/safety, financial/licences) with bold critical-rule highlights & filter, all 10 official track flags & steward penalties, 1950–2026 timeline, 2025 vs 2026 reset comparison, shortened-race points, PU limits, ATR wind-tunnel handicap table, engine/points/safety evolution, and 11 legendary banned technologies<br>• **2026 Grid, Live Second Screen, Fantasy & Arcade**: **Live Race Timing & Watch Party (`/live`)** (22-car tower, tyres, sectors, Race Control + realtime chat), **F1 Fantasy League (`/fantasy`)** ($100M cap, 5 drivers + 2 teams, 2x Turbo & chips), **Lights Out Reaction Test & 20Q F1 Quiz (`/arcade`)**, **1v1 Compare, Teammate H2H & 2026–2028 Contracts (`/compare`)**, **Championship Simulator (`/simulator`)**, **Global `Ctrl+K` Search**, **Platform-Aware Alerts (App: Phone Local Notifications / Web: Email 30m Reminders)**, **8 Paddock Achievement Badges & 1-Click Community Share**, plus 11 teams, 22 drivers & 27 real-GPS circuits |
| **Community, Paddock Lounge & Admin** | • **Naver Cafe-Style Community (`/community`)**: Sticky left cafe sidebar (`Cafe Info` / `My Activity` tabs & board tree), **List/Card/Album view switcher, Hide Notices toggle, pagination, scoped bottom search**, bilingual official notices, image uploads, likes, content reports, Spotify embeds, and a dedicated **Live FIA/F1/Team/Driver/Sponsor RSS News Wire (`/api/f1/news`, with cached Korean auto-translation)** & admin one-click notice publishing<br>• **Paddock Lounge (`/lounge`) & Social**: **14 realtime multi-room chat channels** (3 open rooms + 11 constructor fan lounges), **1:1 Direct Messages (DM)**, **public member profiles (`/users/[id]`)**, **threaded comment replies, `@mention` & DM notifications (🔔)**, **DB-backed live fan polls**, Race Predictions, and Driver of the Day (DOTD) voting<br>• Membership Tiers (Free / Pro / VIP) with **region-aware dual checkout** (🇰🇷 Korea **Toss Payments KRW** · 🌍 Global **Paddle Billing USD** overlay + HMAC webhooks)<br>• `Race Control` Admin Console (members, payments, moderation, prediction scoring, standings sync, audit logs, live Supabase Logs/Advisors, and **Web Push broadcast**) |
| **F1 Radio & Spotify Hub** | • **Radio Hub (`/radio`)**: Real OpenF1 driver-engineer team radio (`/api/f1/team-radio`) + worldwide & Korean live internet radio (`/api/radio/*`, SSRF-hardened audio proxy)<br>• **Spotify F1 Player**: **Glassmorphism floating mini capsule (3-bar audio equalizer, radio mute toggle & mobile circular FAB)** with unified accent theming, guest-accessible F1 catalog search, OAuth **My Spotify** playlists, and Premium **Web Playback SDK** playback |
| **Authentication & Security** | • Supabase Auth with 6-digit email OTP verification, cross-tab sync, region-aware Google/Kakao OAuth, **Web3 wallet login (Ethereum SIWE & Solana SIWS) with email/password linking for mobile app access**, HIBP breached-password checks (`/api/auth/pwned`), 30-day remembered email, and idle timeout guard<br>• `proxy.ts` + `/api/geo` **HMAC-SHA256 IP-bound signed geolocation cookie (`f1-geo`)** and proxy-level admin boundary enforcement (`ADMIN_KOREA_ONLY`)<br>• Strict CSP & security headers (`next.config.ts`), SSRF validation (DNS/private IP/port checks), CSRF same-origin enforcement, API rate limiting, and open-redirect sanitization |
| **UX & Multi-Platform** | • Unified sticky top chrome (GP ticker + header), grouped dropdown desktop navigation & dedicated mobile drawer + bottom tab bar<br>• Zero-FOUC Light/Dark theme toggle & **global `EN / KO` language switching for all regions**<br>• Desktop & mobile Chrome PWA one-click install + Android native APK (`/downloads/F1Community.apk` & GitHub Actions Releases workflow), offline page, Web Push notifications, Capacitor 9 Android/iOS support |

---

### 3. Tech Stack

- **Frontend**: Next.js 16 (App Router, Turbopack, Cache Components, `proxy.ts`), React 19, TypeScript 6, Tailwind CSS v4
- **Backend / Database / Payments**: Next.js Route Handlers, Supabase (`@supabase/ssr`, `@supabase/supabase-js`, Auth & PostgreSQL), Toss Payments API, Jolpica Ergast F1 API, OpenF1 API
- **Audio / Maps**: Spotify Web API & Web Playback SDK, RadioBrowser API & SSRF-hardened Stream Proxy, Google Maps JS API
- **Mobile / PWA**: Web App Manifest, Service Worker & Push Notifications, Capacitor 9 (`android`, `ios`)

---

### 4. Engineering Highlights & Troubleshooting

1. **Bridging Spotify's `127.0.0.1` Loopback OAuth Policy with `localhost:3000` Dev Sessions**
   - *Challenge*: Spotify disallows `http://localhost` as an OAuth Redirect URI (requiring `127.0.0.1`), which breaks `httpOnly` cookie sharing when developing on `http://localhost:3000`.
   - *Solution*: Implemented `HMAC-SHA256` signed OAuth `state` + a dev-only `AES-256-GCM` encrypted, single-use loopback handoff endpoint (`/api/spotify/complete`) with end-to-end CSRF nonce verification. Automatically disabled in production HTTPS deployments.
2. **Eliminating Spotify Web Playback SDK `Device not found (404)` & Token-Refresh Drops**
   - *Challenge*: Calling `/me/player/play` immediately after `/me/player` transfer caused `404` propagation errors; rotating access tokens after 1 hour triggered SDK reconnects and `401` playlist responses.
   - *Solution*: Added transfer propagation backoff, `/me/player/devices` lookup, automatic stale-device reconnection, shared `refresh_token` handling across `/api/spotify/session` and `/api/spotify/playlists`, and decoupled SDK initialization from rotating token strings.
3. **Preventing Windows HDCP Monitor Flicker on Track Changes**
   - *Challenge*: Spotify's Embed iframe triggered Windows GPU HDCP/EME hardware DRM probing on every `loadUri()` track switch.
   - *Solution*: Enforced `allow="autoplay; clipboard-write; encrypted-media 'none'"` on the embed iframe with a one-time navigation refresh so Permissions Policy cleanly blocks EME probes before touching GPU drivers.
4. **Tamper-Resistant Edge Geolocation Without Breaking CDN Caching**
   - *Challenge*: Client-spoofable headers/cookies could bypass region checks, while unconditionally sending `Set-Cookie` on every request would bypass `s-maxage` edge caching on public F1 archive APIs.
   - *Solution*: Pinned header trust to the active hosting provider (`TRUSTED_PROXY_PROVIDER` / Vercel), issued IP-bound `HMAC-SHA256` `httpOnly` `f1-geo` cookies only when changed, and skipped `Set-Cookie` on cacheable public GET routes (`/api/f1/races`, `/api/f1/standings`, `/api/radio/*`).
5. **Resilient 1950–2027 Archive Fetching & Race-Condition Protection**
   - Backed Jolpica historical endpoints with compact built-in tuple archives (covering all 78 seasons and all 24 rounds of 2026/2027) and guarded rapid season switching with `AbortController` + request sequence tracking.

---

### 5. Project Structure

```text
src/
├── app/
│   ├── (auth)/              # Login (Email/OAuth/Web3), signup, password recovery
│   ├── (main)/              # Home, F1 guide (/guide), history (/history), community (/community), Paddock Lounge (/lounge), public profiles (/users/[id]), races (1950-2027), standings (1950-2026), regulations (1950-2026), drivers, teams, circuits, predictions, radio, pricing, profile
│   ├── admin/               # Race Control admin console
│   ├── api/
│   │   ├── admin/logs/      # Admin audit log endpoint
│   │   ├── auth/pwned/      # Breached password check proxy
│   │   ├── f1/              # live, news (RSS wire), entity-image (investors/logos), races (1950-2027), standings (1950-2026), team-radio & circuit-telemetry (OpenF1)
│   │   ├── geo/             # Server-verified geolocation endpoint
│   │   ├── payments/        # Toss Payments prepare, confirm, cancel, history
│   │   ├── push/subscribe/  # Web Push subscription endpoint
│   │   ├── radio/           # countries, stations, stream (SSRF-hardened proxy)
│   │   └── spotify/         # login, callback, complete, session, playlists, catalog
│   └── globals.css          # Light/Dark CSS tokens & custom scrollbars
├── components/              # Layout chrome, NotificationBell, Capacitor bridge, Spotify player, PWA controls, shared UI
├── features/                # Domain modules (auth, community, social, live, race, standings, regulations, guide, history, driver, team, circuit, predictions, radio, payments, pricing, admin)
├── lib/                     # Supabase, security (geo/guards/ssrf), audit, Spotify, i18n, F1 seed data
├── proxy.ts                 # Next.js 16 proxy (HMAC geo verification, Supabase session refresh, admin boundary)
└── stores/                  # themeStore, localeStore, spotifyStore, flairStore, uiStore
android/                     # Capacitor 9 Android wrapper project (SystemBars CSS insets, dark F1 splash)
.github/workflows/           # build-android-apk.yml (Node 24 + JDK 21 APK build & GitHub Releases)
```

---

### 6. Getting Started

#### Prerequisites
- Node.js 20+ and npm *(Node.js 24+ recommended for Capacitor 9 CLI)*
- A Supabase project
- *(Optional)* Spotify Developer App (`Web API` & `Web Playback SDK`), Toss Payments keys, Google Maps JS API key

#### Environment Variables (`.env.local`)

Create a `.env.local` file in the project root:

```env
# Supabase (Project Settings -> Data API / API Keys)
SUPABASE_URL=https://<your-project-ref>.supabase.co
SUPABASE_PUBLISHABLE_KEY=<your-publishable-key>
SUPABASE_SECRET_KEY=<your-secret-key>
SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>
NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<your-publishable-key>

# Security & Geo (recommended for production)
GEO_SIGNING_SECRET=<32+ char random secret>
TRUSTED_PROXY_PROVIDER=vercel # vercel | cloudflare | cloudfront (auto-detected if omitted)
ADMIN_KOREA_ONLY=false        # set true to geo-fence /admin to KR in production

# Spotify (Optional: live F1 catalog search, OAuth playlists, Web Playback SDK)
SPOTIFY_CLIENT_ID=<your-spotify-client-id>
SPOTIFY_CLIENT_SECRET=<your-spotify-client-secret>
SPOTIFY_REDIRECT_URI=http://127.0.0.1:3000/api/spotify/callback

# Toss Payments (Optional: membership checkout)
NEXT_PUBLIC_TOSS_CLIENT_KEY=<your-toss-client-key>
TOSS_SECRET_KEY=<your-toss-secret-key>

# Google Maps, YouTube Data API v3 & Web Push (Optional)
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=<your-google-maps-key>
YOUTUBE_API_KEY=<your-youtube-data-api-v3-key> # Auto-loads official @Formula1 highlights & live shows on /races/[id]
NEXT_PUBLIC_VAPID_PUBLIC_KEY=<your-vapid-public-key>

# Android APK download URL (Optional; defaults to /downloads/F1Community.apk)
# Point to GitHub Releases after running build-android-apk.yml to avoid committing binary APKs to Git
NEXT_PUBLIC_ANDROID_APK_URL=https://github.com/<owner>/<repo>/releases/latest/download/F1Community.apk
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

# Type check & lint
npx tsc --noEmit
npm run lint

# Production build & start
npm run build
npm run start

# Capacitor mobile sync & native IDE launch (optional)
npm run cap:sync
npm run cap:android
npm run cap:ios
```

---

### 7. Disclaimer

This is an **unofficial fan portfolio project** and is not associated in any way with Formula 1, the FIA, or any Formula 1 constructor team.
