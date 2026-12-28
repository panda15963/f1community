"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import {
  F1_QUIZ_QUESTIONS,
  type F1QuizQuestion,
} from "@/features/arcade/data/f1QuizData";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";

type ArcadeTab = "reaction" | "quiz";
type LightsPhase = "idle" | "sequence" | "go" | "result" | "jump";

const REACTION_BEST_KEY = "f1community-reaction-best-ms";
const QUIZ_BEST_KEY = "f1community-quiz-best-pct";

const PRO_BENCHMARKS = [
  { name: "Valtteri Bottas (2017 Austria)", ms: 201 },
  { name: "F1 Grid Average", ms: 225 },
  { name: "F2 / F3 Junior Average", ms: 270 },
  { name: "Casual Fan Average", ms: 330 },
];

export function F1ArcadeView() {
  const { locale } = useI18n();
  const isKo = locale === "ko";

  const [activeTab, setActiveTab] = useState<ArcadeTab>("reaction");

  // ========== LIGHTS OUT REACTION STATE ==========
  const [phase, setPhase] = useState<LightsPhase>("idle");
  const [litColumns, setLitColumns] = useState(0); // 0..5
  const [lastMs, setLastMs] = useState<number | null>(null);
  const [historyMs, setHistoryMs] = useState<number[]>([]);
  const [bestMs, setBestMs] = useState<number | null>(null);
  const goTimeRef = useRef<number>(0);
  const timersRef = useRef<number[]>([]);

  // ========== QUIZ STATE ==========
  const [quizCategory, setQuizCategory] = useState<
    "all" | F1QuizQuestion["category"]
  >("all");
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);
  const [bestQuizPct, setBestQuizPct] = useState<number | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const rBest = window.localStorage.getItem(REACTION_BEST_KEY);
        if (rBest && Number(rBest) > 0) setBestMs(Number(rBest));
        const qBest = window.localStorage.getItem(QUIZ_BEST_KEY);
        if (qBest && Number(qBest) >= 0) setBestQuizPct(Number(qBest));
      } catch {
        // ignore
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const startLightsSequence = useCallback(() => {
    clearTimers();
    setPhase("sequence");
    setLitColumns(0);
    setLastMs(null);

    for (let col = 1; col <= 5; col += 1) {
      const t = window.setTimeout(() => {
        setLitColumns(col);
      }, col * 850);
      timersRef.current.push(t);
    }

    const randomHold = 300 + Math.floor(Math.random() * 2200);
    const goTimer = window.setTimeout(() => {
      setLitColumns(0);
      setPhase("go");
      goTimeRef.current = performance.now();
    }, 5 * 850 + randomHold);
    timersRef.current.push(goTimer);
  }, [clearTimers]);

  const handleTrackPress = useCallback(() => {
    if (phase === "idle" || phase === "result" || phase === "jump") {
      startLightsSequence();
      return;
    }

    if (phase === "sequence") {
      clearTimers();
      setPhase("jump");
      setLitColumns(0);
      return;
    }

    if (phase === "go") {
      const elapsed = Math.max(1, Math.round(performance.now() - goTimeRef.current));
      setLastMs(elapsed);
      setPhase("result");
      setHistoryMs((prev) => [elapsed, ...prev].slice(0, 5));
      setBestMs((prev) => {
        const nextBest = prev === null ? elapsed : Math.min(prev, elapsed);
        try {
          window.localStorage.setItem(REACTION_BEST_KEY, String(nextBest));
        } catch {
          // ignore
        }
        return nextBest;
      });
    }
  }, [clearTimers, phase, startLightsSequence]);

  // Spacebar support on reaction tab
  useEffect(() => {
    if (activeTab !== "reaction") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space" && !e.repeat) {
        const target = e.target as HTMLElement | null;
        if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) {
          return;
        }
        e.preventDefault();
        handleTrackPress();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeTab, handleTrackPress]);

  const avgMs =
    historyMs.length > 0
      ? Math.round(historyMs.reduce((a, b) => a + b, 0) / historyMs.length)
      : null;

  const reactionTier = (ms: number) => {
    if (ms < 190) return isKo ? "⚡ 초인적 폴 시터급!" : "⚡ Superhuman Pole Sitter!";
    if (ms <= 245) return isKo ? "🏆 현역 F1 드라이버 수준" : "🏆 Active F1 Driver Pace";
    if (ms <= 310) return isKo ? "🏎️ F2 / F3 유망주 수준" : "🏎️ F2 / F3 Contender";
    return isKo ? "🔧 스타트 연습 필요" : "🔧 Needs Start Practice";
  };

  // Quiz derived
  const quizPool = useMemo(() => {
    const filtered =
      quizCategory === "all"
        ? F1_QUIZ_QUESTIONS
        : F1_QUIZ_QUESTIONS.filter((q) => q.category === quizCategory);
    return filtered;
  }, [quizCategory]);

  const currentQuestion = quizPool[quizIndex] ?? quizPool[0];

  const handleSelectOption = (idx: number) => {
    if (selectedOpt !== null || !currentQuestion) return;
    setSelectedOpt(idx);
    if (idx === currentQuestion.answerIndex) {
      setQuizScore((prev) => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    if (quizIndex + 1 >= quizPool.length) {
      const pct = Math.round((quizScore / Math.max(1, quizPool.length)) * 100);
      setQuizDone(true);
      setBestQuizPct((prev) => {
        const next = prev === null ? pct : Math.max(prev, pct);
        try {
          window.localStorage.setItem(QUIZ_BEST_KEY, String(next));
        } catch {
          // ignore
        }
        return next;
      });
    } else {
      setQuizIndex((prev) => prev + 1);
      setSelectedOpt(null);
    }
  };

  const resetQuiz = (nextCat: "all" | F1QuizQuestion["category"] = quizCategory) => {
    setQuizCategory(nextCat);
    setQuizIndex(0);
    setSelectedOpt(null);
    setQuizScore(0);
    setQuizDone(false);
  };

  const reactionShareHref = bestMs
    ? `${ROUTES.community}?compose=1&category=general&title=${encodeURIComponent(
        isKo
          ? `[스타트 테스트] 내 F1 라이츠 아웃 반응속도: ${(bestMs / 1000).toFixed(3)}초!`
          : `[Lights Out] My F1 Start Reaction: ${(bestMs / 1000).toFixed(3)}s!`
      )}&content=${encodeURIComponent(
        isKo
          ? `🚦 F1 Lights Out 스타트 반응속도 기록 인증!\n\n• 최고 기록: ${(bestMs / 1000).toFixed(3)}초 (${bestMs} ms)\n• 등급: ${reactionTier(bestMs)}\n\n/arcade 에서 기록 깨실 분 도전하세요!`
          : `🚦 My F1 Lights Out reaction best: ${bestMs} ms (${reactionTier(bestMs)})! Beat me at /arcade!`
      )}`
    : ROUTES.community;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b-2 border-f1-red pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="font-display text-xs font-bold tracking-[0.16em] text-f1-red uppercase">
            {isKo ? "F1 패독 아케이드 · 팬 챌린지" : "F1 PADDOCK ARCADE · FAN CHALLENGE"}
          </span>
          <h1 className="mt-1 font-display text-3xl font-black tracking-tight text-f1-text sm:text-4xl">
            {isKo
              ? "스타트 반응속도 테스트 & F1 마스터 퀴즈"
              : "Lights Out Reaction Test & F1 Quiz"}
          </h1>
          <p className="mt-1.5 max-w-3xl text-sm text-f1-text-secondary">
            {isKo
              ? "실제 F1 스타트 5불 소등 순간의 반응속도(ms)를 측정하고, 규정·역사·서킷·기술 20문제 퀴즈로 프로필 업적 뱃지를 해금해 보세요."
              : "Test your reflexes against an authentic 5-red-light F1 starting gantry and prove your knowledge in the 20-question F1 Master Quiz."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          <span className="rounded-md border border-f1-border bg-f1-surface px-3 py-1.5 font-bold text-f1-text">
            ⚡ {isKo ? "최고 반응" : "Best"}:{" "}
            {bestMs !== null ? `${(bestMs / 1000).toFixed(3)}s` : "—"}
          </span>
          <span className="rounded-md border border-f1-border bg-f1-surface px-3 py-1.5 font-bold text-f1-text">
            🧠 {isKo ? "퀴즈 최고" : "Quiz Best"}:{" "}
            {bestQuizPct !== null ? `${bestQuizPct}%` : "—"}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="inline-flex rounded-lg border border-f1-border bg-f1-bg-alt p-1 font-display text-xs font-bold">
        <button
          type="button"
          onClick={() => setActiveTab("reaction")}
          className={cn(
            "cursor-pointer rounded-md px-4 py-2 uppercase transition-colors",
            activeTab === "reaction"
              ? "bg-f1-red text-white shadow-sm"
              : "text-f1-text-secondary hover:text-f1-text"
          )}
        >
          🚦 {isKo ? "라이츠 아웃 스타트 테스트" : "Lights Out Reaction"}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("quiz")}
          className={cn(
            "cursor-pointer rounded-md px-4 py-2 uppercase transition-colors",
            activeTab === "quiz"
              ? "bg-f1-red text-white shadow-sm"
              : "text-f1-text-secondary hover:text-f1-text"
          )}
        >
          🧠 {isKo ? `F1 마스터 퀴즈 (${F1_QUIZ_QUESTIONS.length}문)` : `F1 Master Quiz (${F1_QUIZ_QUESTIONS.length}Q)`}
        </button>
      </div>

      {/* ==================== TAB 1: LIGHTS OUT REACTION TEST ==================== */}
      {activeTab === "reaction" ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div
              role="button"
              tabIndex={0}
              onClick={handleTrackPress}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleTrackPress();
              }}
              className={cn(
                "flex min-h-[360px] cursor-pointer select-none flex-col items-center justify-between rounded-2xl border-2 p-6 text-center transition-colors sm:p-8",
                phase === "go"
                  ? "border-emerald-500 bg-emerald-500/10"
                  : phase === "jump"
                    ? "border-f1-red bg-f1-red/15"
                    : "border-f1-border bg-zinc-950 text-white"
              )}
            >
              <div className="font-mono text-[11px] font-bold tracking-[0.2em] text-zinc-400 uppercase">
                FIA STARTING GANTRY · TAP OR PRESS SPACEBAR
              </div>

              {/* 5 Authentic Gantry Light Pods */}
              <div className="my-6 flex items-center justify-center gap-3 sm:gap-5">
                {[1, 2, 3, 4, 5].map((col) => {
                  const isOn = litColumns >= col;
                  return (
                    <div
                      key={col}
                      className="flex flex-col gap-2 rounded-xl border border-zinc-800 bg-zinc-900 p-2.5 shadow-inner sm:p-3"
                    >
                      <span className="h-5 w-5 rounded-full bg-zinc-800 sm:h-7 sm:w-7" />
                      <span
                        className={cn(
                          "h-6 w-6 rounded-full transition-all duration-75 sm:h-9 sm:w-9",
                          isOn
                            ? "bg-red-600 shadow-[0_0_24px_rgba(239,68,68,0.95)]"
                            : "bg-zinc-800"
                        )}
                      />
                      <span
                        className={cn(
                          "h-6 w-6 rounded-full transition-all duration-75 sm:h-9 sm:w-9",
                          isOn
                            ? "bg-red-600 shadow-[0_0_24px_rgba(239,68,68,0.95)]"
                            : "bg-zinc-800"
                        )}
                      />
                    </div>
                  );
                })}
              </div>

              {/* Live Readout */}
              <div className="space-y-1.5">
                {phase === "idle" ? (
                  <>
                    <div className="font-display text-2xl font-black text-white">
                      {isKo ? "화면 클릭 또는 스페이스바로 시작" : "Click or Press Space to Start"}
                    </div>
                    <p className="text-xs text-zinc-400">
                      {isKo
                        ? "적색등 5개가 모두 켜진 뒤 꺼지는 순간 바로 클릭하세요!"
                        : "Wait for all 5 red lights to illuminate, then react the instant they go out!"}
                    </p>
                  </>
                ) : phase === "sequence" ? (
                  <div className="font-display text-2xl font-black text-amber-400">
                    {isKo ? "대기 중... 아직 출발하지 마세요!" : "HOLD... WAIT FOR LIGHTS OUT!"}
                  </div>
                ) : phase === "go" ? (
                  <div className="font-display text-4xl font-black text-emerald-500">
                    LIGHTS OUT! GO! GO! GO!
                  </div>
                ) : phase === "jump" ? (
                  <>
                    <div className="font-display text-3xl font-black text-f1-red">
                      🚨 JUMP START! (+5s {isKo ? "부정 출발" : "PENALTY"})
                    </div>
                    <p className="text-xs text-f1-text-secondary">
                      {isKo
                        ? "불이 꺼지기 전에 움직였습니다. 다시 클릭해 재도전하세요."
                        : "Moved before lights out! Click to try again."}
                    </p>
                  </>
                ) : (
                  <>
                    <div className="font-mono text-5xl font-black text-f1-red tabular-nums">
                      {((lastMs ?? 0) / 1000).toFixed(3)}s
                    </div>
                    <div className="font-display text-base font-black text-white">
                      {lastMs !== null ? reactionTier(lastMs) : ""}
                    </div>
                    <p className="text-xs text-zinc-400">
                      {isKo ? "다시 클릭해 재측정" : "Tap anywhere to run again"}
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-4">
            <Card variant="red" className="space-y-3 p-5">
              <h2 className="font-display text-sm font-black tracking-wider text-f1-text uppercase">
                {isKo ? "내 기록 & 프로 비교" : "My Stats & Pro Benchmarks"}
              </h2>
              <div className="grid grid-cols-2 gap-2 font-mono">
                <div className="rounded-lg border border-f1-border bg-f1-bg-alt p-3">
                  <div className="text-[10px] text-f1-text-muted uppercase">BEST</div>
                  <div className="mt-0.5 text-xl font-black text-f1-red">
                    {bestMs !== null ? `${bestMs} ms` : "—"}
                  </div>
                </div>
                <div className="rounded-lg border border-f1-border bg-f1-bg-alt p-3">
                  <div className="text-[10px] text-f1-text-muted uppercase">AVG (5)</div>
                  <div className="mt-0.5 text-xl font-black text-f1-text">
                    {avgMs !== null ? `${avgMs} ms` : "—"}
                  </div>
                </div>
              </div>

              {bestMs !== null && bestMs < 250 ? (
                <div className="rounded-md border border-emerald-500/40 bg-emerald-500/12 px-3 py-2 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                  🏅 {isKo ? "프로필 '라이츠 아웃 에이스' 뱃지 해금 완료!" : "'Lights Out Ace' Profile Badge Unlocked!"}
                </div>
              ) : null}

              <div className="space-y-1.5 border-t border-f1-border pt-3 text-xs">
                {PRO_BENCHMARKS.map((bm) => (
                  <div
                    key={bm.name}
                    className="flex items-center justify-between text-f1-text-secondary"
                  >
                    <span>{bm.name}</span>
                    <span className="font-mono font-bold text-f1-text">
                      {(bm.ms / 1000).toFixed(3)}s
                    </span>
                  </div>
                ))}
              </div>

              {bestMs !== null ? (
                <Link href={reactionShareHref} className="block pt-1">
                  <Button variant="primary" size="sm" className="w-full uppercase">
                    {isKo ? "커뮤니티에 기록 인증 →" : "Share Record to Community →"}
                  </Button>
                </Link>
              ) : null}
            </Card>
          </div>
        </div>
      ) : null}

      {/* ==================== TAB 2: F1 MASTER QUIZ ==================== */}
      {activeTab === "quiz" ? (
        <div className="mx-auto max-w-3xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "all", ko: "전체 (20문)", en: "All (20)" },
                  { id: "rules", ko: "FIA 규정", en: "Rules" },
                  { id: "tech", ko: "머신·전략", en: "Tech" },
                  { id: "history", ko: "F1 역사", en: "History" },
                  { id: "circuits", ko: "서킷", en: "Circuits" },
                ] as const
              ).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => resetQuiz(c.id)}
                  className={cn(
                    "cursor-pointer rounded-md border px-2.5 py-1 font-display text-xs font-bold",
                    quizCategory === c.id
                      ? "border-f1-red bg-f1-red text-white"
                      : "border-f1-border bg-f1-bg-alt text-f1-text-secondary hover:text-f1-text"
                  )}
                >
                  {isKo ? c.ko : c.en}
                </button>
              ))}
            </div>
            <span className="font-mono text-xs font-bold text-f1-text-muted">
              {isKo ? "현재 점수" : "Score"}: {quizScore} / {quizPool.length}
            </span>
          </div>

          {quizDone ? (
            <Card variant="red" className="space-y-4 p-8 text-center">
              <div className="font-mono text-xs font-bold tracking-[0.2em] text-f1-red uppercase">
                CHECKERED FLAG · QUIZ COMPLETE
              </div>
              <div className="font-mono text-5xl font-black text-f1-text">
                {Math.round((quizScore / Math.max(1, quizPool.length)) * 100)}%
              </div>
              <p className="text-sm font-bold text-f1-text-secondary">
                {quizScore} / {quizPool.length}{" "}
                {isKo ? "문제 정답!" : "Correct Answers!"}
              </p>
              {Math.round((quizScore / Math.max(1, quizPool.length)) * 100) >= 80 ? (
                <p className="inline-block rounded-full border border-emerald-500/40 bg-emerald-500/12 px-4 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                  🏅 {isKo ? "프로필 'F1 규정 마스터' 뱃지가 해금되었습니다!" : "'F1 Rulebook Master' Profile Badge Unlocked!"}
                </p>
              ) : null}
              <div className="flex flex-wrap justify-center gap-2 pt-2">
                <Button variant="primary" onClick={() => resetQuiz()}>
                  {isKo ? "다시 도전하기" : "Play Again"}
                </Button>
                <Link
                  href={`${ROUTES.community}?compose=1&category=general&title=${encodeURIComponent(
                    isKo
                      ? `[F1 퀴즈] ${quizScore}/${quizPool.length} 정답 (${Math.round((quizScore / Math.max(1, quizPool.length)) * 100)}점) 인증!`
                      : `[F1 Quiz] Scored ${quizScore}/${quizPool.length}!`
                  )}&content=${encodeURIComponent(
                    isKo
                      ? `🧠 F1 마스터 퀴즈 결과: ${quizScore} / ${quizPool.length} 정답!\n/arcade 에서 여러분도 F1 덕력을 테스트해 보세요!`
                      : `🧠 Scored ${quizScore}/${quizPool.length} on the F1 Master Quiz at /arcade!`
                  )}`}
                >
                  <Button variant="secondary">
                    {isKo ? "커뮤니티에 점수 공유 →" : "Share Score →"}
                  </Button>
                </Link>
              </div>
            </Card>
          ) : currentQuestion ? (
            <Card variant="default" className="space-y-5 p-6">
              <div className="flex items-center justify-between font-mono text-xs text-f1-text-muted">
                <span>
                  QUESTION {quizIndex + 1} / {quizPool.length}
                </span>
                <span className="uppercase">{currentQuestion.category}</span>
              </div>

              <h2 className="font-display text-lg font-black leading-snug text-f1-text sm:text-xl">
                {isKo ? currentQuestion.questionKo : currentQuestion.questionEn}
              </h2>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {(isKo
                  ? currentQuestion.optionsKo
                  : currentQuestion.optionsEn
                ).map((opt, idx) => {
                  const answered = selectedOpt !== null;
                  const isCorrect = idx === currentQuestion.answerIndex;
                  const isPicked = idx === selectedOpt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={answered}
                      onClick={() => handleSelectOption(idx)}
                      className={cn(
                        "cursor-pointer rounded-xl border p-3.5 text-left text-sm font-bold transition-all disabled:cursor-default",
                        !answered
                          ? "border-f1-border bg-f1-bg-alt text-f1-text hover:border-f1-red"
                          : isCorrect
                            ? "border-2 border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                            : isPicked
                              ? "border-2 border-f1-red bg-f1-red/15 text-f1-red"
                              : "border-f1-border bg-f1-bg-alt/50 text-f1-text-muted"
                      )}
                    >
                      <span className="mr-2 font-mono text-xs opacity-70">
                        {String.fromCharCode(65 + idx)}.
                      </span>
                      {opt}
                    </button>
                  );
                })}
              </div>

              {selectedOpt !== null ? (
                <div className="space-y-3 rounded-xl border border-f1-border bg-f1-bg-alt p-4">
                  <div className="font-display text-xs font-black uppercase">
                    {selectedOpt === currentQuestion.answerIndex
                      ? isKo
                        ? "✅ 정답입니다!"
                        : "✅ Correct!"
                      : isKo
                        ? "❌ 아쉽습니다!"
                        : "❌ Not quite!"}
                  </div>
                  <p className="text-xs leading-relaxed text-f1-text-secondary">
                    {isKo
                      ? currentQuestion.explanationKo
                      : currentQuestion.explanationEn}
                  </p>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleNextQuestion}
                    className="uppercase"
                  >
                    {quizIndex + 1 >= quizPool.length
                      ? isKo
                        ? "최종 결과 보기 →"
                        : "See Final Score →"
                      : isKo
                        ? "다음 문제 →"
                        : "Next Question →"}
                  </Button>
                </div>
              ) : null}
            </Card>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
