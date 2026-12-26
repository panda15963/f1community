import { hasSupabaseEnv } from "@/config/env";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { ActionResult } from "@/types/common";

export interface CommunityPollOption {
  id: string;
  labelKo: string;
  labelEn: string;
  color: string;
}

export interface CommunityPoll {
  id: string;
  questionKo: string;
  questionEn: string;
  options: CommunityPollOption[];
  counts: Record<string, number>;
  totalVotes: number;
  myVoteOptionId: string | null;
}

const LOCAL_POLL_VOTES_KEY = "f1community-live-polls-v1";

export const FALLBACK_POLLS: Omit<
  CommunityPoll,
  "counts" | "totalVotes" | "myVoteOptionId"
>[] = [
  {
    id: "2026-wdc-favorite",
    questionKo: "2026 월드 드라이버 챔피언 유력 후보는?",
    questionEn: "Who will win the 2026 Drivers' Championship?",
    options: [
      {
        id: "norris",
        labelKo: "L. 노리스 (McLaren)",
        labelEn: "L. Norris (McLaren)",
        color: "#FF8000",
      },
      {
        id: "leclerc",
        labelKo: "C. 르클레르 (Ferrari)",
        labelEn: "C. Leclerc (Ferrari)",
        color: "#E8002D",
      },
      {
        id: "verstappen",
        labelKo: "M. 베르스타펜 (Red Bull)",
        labelEn: "M. Verstappen (Red Bull)",
        color: "#3671C6",
      },
      {
        id: "hamilton",
        labelKo: "L. 해밀턴 (Ferrari)",
        labelEn: "L. Hamilton (Ferrari)",
        color: "#F59E0B",
      },
    ],
  },
  {
    id: "2026-wcc-darkhorse",
    questionKo: "2026 신규 규정 최대 다크호스 팀은?",
    questionEn: "Biggest dark horse constructor under 2026 rules?",
    options: [
      {
        id: "aston-martin",
        labelKo: "애스턴 마틴 (뉴이 + 혼다)",
        labelEn: "Aston Martin (Newey + Honda)",
        color: "#229971",
      },
      {
        id: "mercedes",
        labelKo: "메르세데스 (신형 하이브리드 PU)",
        labelEn: "Mercedes (2026 Hybrid PU)",
        color: "#27F4D2",
      },
      {
        id: "williams",
        labelKo: "윌리엄스 (사인츠 + 알본)",
        labelEn: "Williams (Sainz + Albon)",
        color: "#1868DB",
      },
      {
        id: "audi",
        labelKo: "아우디 (풀 팩토리 데뷔)",
        labelEn: "Audi (Works Factory Debut)",
        color: "#F50537",
      },
    ],
  },
  {
    id: "2026-new-entry-pick",
    questionKo: "2026 가장 기대되는 신규 관전 포인트는?",
    questionEn: "Most exciting 2026 F1 storyline?",
    options: [
      {
        id: "active-aero",
        labelKo: "액티브 에어로 & 오버테이크 모드",
        labelEn: "Active Aero & Overtake Mode",
        color: "#E10600",
      },
      {
        id: "cadillac",
        labelKo: "캐딜락 11번째 팀 & 페레즈·보타스",
        labelEn: "Cadillac 11th Team (Pérez & Bottas)",
        color: "#C9A44C",
      },
      {
        id: "rookies",
        labelKo: "안토넬리·하자르·린드블라드 영건 대전",
        labelEn: "Antonelli, Hadjar & Lindblad Youth Wave",
        color: "#6692FF",
      },
    ],
  },
];

function readLocalVotes(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(LOCAL_POLL_VOTES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object") return {};
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof v === "string") out[k] = v;
    }
    return out;
  } catch {
    return {};
  }
}

function writeLocalVotes(map: Record<string, string>) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCAL_POLL_VOTES_KEY, JSON.stringify(map));
  } catch {
    // ignore quota
  }
}

function parseOptions(raw: unknown): CommunityPollOption[] {
  if (!Array.isArray(raw)) return [];
  const list: CommunityPollOption[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    if (
      typeof obj.id === "string" &&
      typeof obj.labelKo === "string" &&
      typeof obj.labelEn === "string" &&
      typeof obj.color === "string"
    ) {
      list.push({
        id: obj.id,
        labelKo: obj.labelKo,
        labelEn: obj.labelEn,
        color: obj.color,
      });
    }
  }
  return list;
}

function buildFallbackPolls(): CommunityPoll[] {
  const localVotes = readLocalVotes();
  return FALLBACK_POLLS.map((poll) => {
    const myVoteOptionId = localVotes[poll.id] ?? null;
    const counts: Record<string, number> = {};
    for (const opt of poll.options) {
      counts[opt.id] = myVoteOptionId === opt.id ? 1 : 0;
    }
    return {
      ...poll,
      counts,
      totalVotes: myVoteOptionId ? 1 : 0,
      myVoteOptionId,
    };
  });
}

export async function getActiveCommunityPolls(): Promise<{
  polls: CommunityPoll[];
  dbBacked: boolean;
}> {
  if (!hasSupabaseEnv()) {
    return { polls: buildFallbackPolls(), dbBacked: false };
  }

  const supabase = createSupabaseBrowserClient();
  const [pollsRes, votesRes, userRes] = await Promise.all([
    supabase
      .from("community_polls")
      .select("id, question_ko, question_en, options, is_active, created_at")
      .eq("is_active", true)
      .order("created_at", { ascending: true }),
    supabase
      .from("community_poll_votes")
      .select("poll_id, user_id, option_id"),
    supabase.auth.getUser(),
  ]);

  if (pollsRes.error || !pollsRes.data || pollsRes.data.length === 0) {
    return { polls: buildFallbackPolls(), dbBacked: false };
  }

  const currentUserId = userRes.data.user?.id ?? null;
  const votes = votesRes.error ? [] : (votesRes.data ?? []);

  const polls: CommunityPoll[] = pollsRes.data.map((row) => {
    const options = parseOptions(row.options);
    const counts: Record<string, number> = {};
    for (const opt of options) {
      counts[opt.id] = 0;
    }

    let myVoteOptionId: string | null = null;
    let totalVotes = 0;

    for (const vote of votes) {
      if (vote.poll_id !== row.id) continue;
      if (vote.option_id in counts) {
        counts[vote.option_id] += 1;
        totalVotes += 1;
      }
      if (currentUserId && vote.user_id === currentUserId) {
        myVoteOptionId = vote.option_id;
      }
    }

    return {
      id: row.id,
      questionKo: row.question_ko,
      questionEn: row.question_en,
      options,
      counts,
      totalVotes,
      myVoteOptionId,
    };
  });

  return { polls, dbBacked: true };
}

export async function castCommunityPollVote(
  pollId: string,
  optionId: string
): Promise<ActionResult<{ savedToDb: boolean }>> {
  const localVotes = readLocalVotes();
  writeLocalVotes({ ...localVotes, [pollId]: optionId });

  if (!hasSupabaseEnv()) {
    return { data: { savedToDb: false } };
  }

  const supabase = createSupabaseBrowserClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "AUTH_REQUIRED" };
  }

  const { error } = await supabase.from("community_poll_votes").upsert(
    {
      poll_id: pollId,
      user_id: user.id,
      option_id: optionId,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "poll_id,user_id" }
  );

  if (error) {
    return { error: error.message };
  }

  return { data: { savedToDb: true } };
}
