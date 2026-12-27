import type { Locale } from "@/lib/i18n/messages";
import type { Post } from "../types/post";

interface BilingualPostEntry {
  matchTitles: string[];
  koTitle: string;
  koContent: string;
  enTitle: string;
  enContent: string;
}

const BILINGUAL_COMMUNITY_POSTS: BilingualPostEntry[] = [
  {
    matchTitles: [
      "[필독] F1 패독 카페 이용 규칙 및 신고 안내",
      "[Must Read] F1 Paddock Cafe Rules & Reporting Guide",
    ],
    koTitle: "[필독] F1 패독 카페 이용 규칙 및 신고 안내",
    koContent:
      "안녕하세요, F1 패독 커뮤니티 카페 운영진(Race Control)입니다.\n모든 F1 팬들이 즐겁고 쾌적하게 소통할 수 있도록 아래 기본 규칙을 꼭 지켜주세요.\n\n1. 상호 존중 및 팬덤 비하 금지\n• 특정 드라이버, 팀, 관계자 또는 다른 회원을 향한 욕설·비하·인신공격·분쟁 조장을 금지합니다.\n• 건전한 레이스 분석과 의견 차이는 언제든 환영하지만, 상대방의 응원 팀을 조롱하는 표현은 제재 대상입니다.\n\n2. 불법 중계·저작권 침해·광고 도배 금지\n• 불법 스트리밍 사이트 링크 공유, 유료 기사·사진 무단 전재, 상업적 홍보 및 반복 도배 글은 사전 통보 없이 삭제됩니다.\n\n3. 게시판 말머리 준수\n• 레이스 토론 / 뉴스·소식 / 테크·분석 / 자유 게시판 등 주제에 맞는 게시판을 선택해 작성해 주세요.\n\n4. 신고 및 제재 안내\n• 부적절한 게시글이나 댓글을 발견하시면 우측의 신고 버튼(Report)을 눌러 주세요.\n• 운영진 확인 후 삭제·경고 또는 이용 제한 조치가 진행됩니다.\n\n함께 매너 있는 F1 패독 문화를 만들어가요! 🏁",
    enTitle: "[Must Read] F1 Paddock Cafe Rules & Reporting Guide",
    enContent:
      "Welcome to the F1 Paddock Community Cafe (Race Control).\nPlease follow these core guidelines so every Formula 1 fan can enjoy constructive discussion:\n\n1. Respect Fellow Fans, Drivers & Teams\n• Personal attacks, hate speech, harassment, and toxic fandom baiting are strictly prohibited.\n• Passionate race debates and tactical disagreements are always welcome—keep it about the sport, not the person.\n\n2. No Illegal Streams, Piracy, or Spam\n• Links to unauthorized broadcasts, paywalled content reposts, commercial spam, and repetitive flooding will be removed without notice.\n\n3. Use the Right Board & Category\n• Please select the matching board (Race, News, Tech, General) when posting.\n\n4. Reporting & Moderation\n• If you spot a rule-breaking post or comment, click the Report button so Race Control can review and take action promptly.\n\nThank you for helping keep our paddock welcoming! 🏁",
  },
  {
    matchTitles: [
      "[스포일러 규정] 그랑프리 예선·결승 결과 스포일러 방지 안내",
      "[Spoiler Policy] 24-Hour Grand Prix Spoiler Prevention Guide",
    ],
    koTitle: "[스포일러 규정] 그랑프리 예선·결승 결과 스포일러 방지 안내",
    koContent:
      "Formula 1은 전 세계 시차로 인해 본방송 대신 녹화·다시보기(Replay)로 시청하시는 팬분들이 많습니다.\n모두가 긴장감 있게 레이스를 즐길 수 있도록 스포일러 규정을 운영합니다.\n\n1. 세션 종료 후 24시간 동안 제목 스포일러 금지\n• 퀄리파잉(Q3 폴 포지션), 스프린트, 결승 우승자, 리타이어(DNF)·사고·페널티 결과를 게시글 제목에 직접 쓰지 말아 주세요.\n  - ❌ 나쁜 예: \"노리스 호주 GP 우승! 베르스타펜 1랩 리타이어 실화냐\"\n  - ✅ 좋은 예: \"[스포] 호주 GP 결승전 후기 및 타이어 전략 정리\"\n\n2. 결과 토론 시 말머리 [스포] 사용 권장\n• 경기 직후 결과·하이라이트·판정 토론 글은 제목 앞에 [스포]를 붙여주시고, 구체적인 내용은 본문에 작성해 주세요.\n\n3. 실시간 중계 감상은 패독 라운지 이용!\n• 경기 중 실시간 탄성·중계 대화는 [패독 라운지(/lounge) → 레이스 라이브 중계방] 또는 [팀별 팬 라운지]에서 자유롭게 나누실 수 있습니다.\n\n다시보기 팬분들을 위한 작은 배려에 감사드립니다. 🏎️",
    enTitle: "[Spoiler Policy] 24-Hour Grand Prix Spoiler Prevention Guide",
    enContent:
      "Because Formula 1 races run across global time zones, many fans watch Qualifying, Sprints, and Grands Prix on replay.\nPlease follow our 24-hour spoiler policy:\n\n1. No Result Spoilers in Post Titles for 24 Hours\n• Do not put pole sitters, race winners, DNFs, crashes, or steward penalties directly in the post title during the 24 hours after a session finishes.\n  - ❌ Avoid: \"Norris wins Australian GP after Lap 1 crash!\"\n  - ✅ Good: \"[Spoiler] Australian GP Race Debrief & Tyre Strategy Thoughts\"\n\n2. Prefix Result Threads with [Spoiler]\n• Put [Spoiler] at the start of your title and keep detailed outcomes inside the post body.\n\n3. Live Reaction Chat Belongs in Paddock Lounge!\n• Share real-time reactions during sessions in [Paddock Lounge (/lounge) → Live Race Watchroom] or your constructor's Team Fan Room.\n\nThanks for looking out for fellow replay watchers! 🏎️",
  },
  {
    matchTitles: [
      "[초보 환영] F1 패독 카페 100% 활용 가이드",
      "[Welcome Guide] How to Get the Most Out of F1 Paddock Cafe",
    ],
    koTitle: "[초보 환영] F1 패독 카페 100% 활용 가이드",
    koContent:
      "F1 패독 커뮤니티 카페에 오신 것을 환영합니다! 처음 방문하신 분들을 위해 주요 기능을 한눈에 정리해 드립니다.\n\n1. 응원 팀 플레어 & 내 프로필 설정\n• 마이페이지(/profile)에서 2026 그리드 11개 팀 중 응원 팀을 선택하면 게시글·댓글·채팅 닉네임 옆에 팀 배지가 표시됩니다.\n• 다른 회원의 닉네임을 클릭하면 공개 프로필(/users)에서 작성 글과 응원 팀을 확인하고 바로 1:1 DM을 보낼 수 있습니다.\n\n2. 실시간 소통 — 패독 라운지 (/lounge)\n• 전체 레이스 중계방·자유 수다방·테크 토론방 + 11개 컨스트럭터별 팬 라운지(총 14개 실시간 채팅방)를 지원합니다.\n• 닉네임 검색으로 1:1 다이렉트 메시지(DM)를 주고받거나 DB 연동 실시간 팬 투표에 참여해 보세요.\n\n3. 게시판 꿀팁\n• 상단 컨트롤에서 [목록 / 카드 / 앨범] 보기 전환과 [공지 숨기기] 기능을 사용할 수 있습니다.\n• 댓글에서 [답글] 버튼이나 @닉네임 멘션을 남기면 상대방의 헤더 알림 종(🔔)으로 실시간 알림이 전달됩니다.\n• 본문에 Spotify 트랙·플레이리스트 링크를 붙여넣으면 자동으로 플레이어가 임베드됩니다.\n\n4. F1 입문 & 아카이브 메뉴\n• 처음 F1을 보신다면 [F1 입문 가이드(/guide)]에서 타이어·퀄리파잉·용어를 쉽게 익혀보세요.\n• [실시간 F1 뉴스 속보] 탭에서는 FIA·F1·팀·드라이버·스폰서 최신 해외 뉴스를 실시간으로 확인할 수 있습니다.\n\n즐거운 2026 시즌 함께 달려봐요! 🏆",
    enTitle: "[Welcome Guide] How to Get the Most Out of F1 Paddock Cafe",
    enContent:
      "Welcome to the F1 Paddock Community Cafe! Here is a quick tour of everything you can do:\n\n1. Team Flair & Public Member Profiles\n• Pick your favorite 2026 constructor in My Paddock (/profile) to display your team badge beside your nickname across posts, comments, and chat.\n• Click any member's nickname to view their public profile (/users) and start a 1:1 Direct Message.\n\n2. Live Social Hub — Paddock Lounge (/lounge)\n• Jump into 14 live chat rooms (3 open channels + 11 constructor fan rooms), send 1:1 DMs by searching nicknames, and vote in live DB-backed fan polls.\n\n3. Community Cafe Features\n• Switch between [List / Card / Album] views, toggle [Hide notices], reply in nested comment threads, and use @nickname mentions for live bell notifications (🔔).\n• Paste any Spotify track or playlist link in a post to embed an interactive player automatically.\n\n4. F1 Learning & Live News\n• New to F1? Check out the [F1 Guide (/guide)] for qualifying, tyres, pit strategy, and glossary.\n• Open the [Live F1 News] tab in the left sidebar for real-time FIA, F1, team, driver, and sponsor headlines.\n\nEnjoy the 2026 season together! 🏆",
  },
];

const BY_TITLE = new Map<string, BilingualPostEntry>();
for (const entry of BILINGUAL_COMMUNITY_POSTS) {
  for (const title of entry.matchTitles) {
    BY_TITLE.set(title, entry);
  }
}

export function localizeCommunityPost(post: Post, locale: Locale): Post {
  const entry = BY_TITLE.get(post.title);
  if (!entry) return post;
  if (locale === "ko") {
    return {
      ...post,
      title: entry.koTitle,
      content: entry.koContent,
    };
  }
  return {
    ...post,
    title: entry.enTitle,
    content: entry.enContent,
  };
}
