"use client";

import { useState } from "react";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { PageHeader } from "@/components/common/PageHeader";
import { hasSupabaseEnv } from "@/config/env";
import { useAuth } from "@/features/auth/hooks/useAuth";
import type { Post } from "@/features/community/types/post";
import type { Driver } from "@/features/driver/types/driver";
import type { Race, RaceStatus } from "@/features/race/types/race";
import type { LiveF1Snapshot } from "@/lib/api/f1ExternalApi";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";
import { useUiStore } from "@/stores/uiStore";
import {
  adminDeletePost,
  togglePostPin,
  updateDriverPoints,
  updateRaceStatus,
  type AdminDashboardStats,
} from "../services/adminService";

interface AdminDashboardProps {
  stats: AdminDashboardStats;
  initialPosts: Post[];
  initialRaces: Race[];
  initialDrivers: Driver[];
}

type AdminTab = "overview" | "moderation" | "standings";

export function AdminDashboard({
  stats,
  initialPosts,
  initialRaces,
  initialDrivers,
}: AdminDashboardProps) {
  const { t } = useI18n();
  const { user, isLoading } = useAuth();
  const { openAuthModal } = useUiStore();

  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [races, setRaces] = useState<Race[]>(initialRaces);
  const [drivers, setDrivers] = useState<Driver[]>(initialDrivers);
  const [apiSnapshot, setApiSnapshot] = useState<LiveF1Snapshot | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const supabaseEnabled = hasSupabaseEnv();
  const isAuthorized = !supabaseEnabled || user?.role === "admin";

  if (isLoading) {
    return (
      <Card variant="default" className="p-8 text-center text-sm text-f1-text-secondary">
        Checking Race Control authorization...
      </Card>
    );
  }

  if (!isAuthorized) {
    return (
      <Card variant="red" className="mx-auto max-w-lg p-8 text-center">
        <div className="font-mono text-xs font-bold tracking-[0.2em] text-f1-red uppercase">
          403 · RACE CONTROL
        </div>
        <h1 className="mt-2 font-display text-2xl font-black text-f1-text">
          {t.admin.restrictedTitle}
        </h1>
        <p className="mt-2 text-sm text-f1-text-secondary">
          {t.admin.restrictedDesc}
        </p>
        <Button
          variant="primary"
          className="mt-6 uppercase"
          onClick={() => openAuthModal("login")}
        >
          {t.auth.loginTab}
        </Button>
      </Card>
    );
  }

  const handleTogglePin = async (post: Post) => {
    const nextPinned = !post.isPinned;
    const res = await togglePostPin(post.id, nextPinned);
    if (res.error) {
      setNotice(res.error);
      return;
    }
    setPosts((prev) =>
      prev.map((p) => (p.id === post.id ? { ...p, isPinned: nextPinned } : p))
    );
    setNotice(nextPinned ? "Post pinned." : "Post unpinned.");
  };

  const handleDeletePost = async (postId: string) => {
    const res = await adminDeletePost(postId);
    if (res.error) {
      setNotice(res.error);
      return;
    }
    setPosts((prev) => prev.filter((p) => p.id !== postId));
    setNotice("Post deleted.");
  };

  const handleRaceStatus = async (raceId: string, status: RaceStatus) => {
    const res = await updateRaceStatus(raceId, status);
    if (res.error) {
      setNotice(res.error);
      return;
    }
    setRaces((prev) =>
      prev.map((r) => (r.id === raceId ? { ...r, status } : r))
    );
    setNotice(`Race status updated to ${status}.`);
  };

  const handleAdjustPoints = async (driver: Driver, delta: number) => {
    const nextPoints = Math.max(0, driver.points + delta);
    const res = await updateDriverPoints(driver.id, nextPoints);
    if (res.error) {
      setNotice(res.error);
      return;
    }
    setDrivers((prev) =>
      prev
        .map((d) => (d.id === driver.id ? { ...d, points: nextPoints } : d))
        .sort((a, b) => b.points - a.points)
    );
  };

  const handleSyncApi = async () => {
    setSyncing(true);
    try {
      const response = await fetch("/api/f1/live");
      if (response.ok) {
        const data = (await response.json()) as LiveF1Snapshot;
        setApiSnapshot(data);
        setNotice(`Live F1 API checked (${data.source}).`);
      }
    } finally {
      setSyncing(false);
    }
  };

  const kpiItems = [
    { label: "Members", value: stats.totalUsers },
    { label: "Posts", value: posts.length },
    { label: "Races", value: races.length },
    { label: "Drivers / Teams", value: `${drivers.length} / ${stats.totalTeams}` },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t.admin.eyebrow}
        title={t.admin.title}
        description={t.admin.description}
        actions={
          <Button
            variant="primary"
            size="sm"
            disabled={syncing}
            onClick={() => void handleSyncApi()}
            className="uppercase"
          >
            {syncing ? t.detail.liveApiSyncing : t.admin.syncExternalApi}
          </Button>
        }
      />

      {!supabaseEnabled ? (
        <div className="rounded-md border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
          {t.admin.devPreviewNote}
        </div>
      ) : null}

      {notice ? (
        <div className="rounded-md border border-f1-red/40 bg-f1-red/10 px-4 py-2 text-xs font-semibold text-f1-red">
          {notice}
        </div>
      ) : null}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "overview", label: t.admin.tabOverview },
            { id: "moderation", label: t.admin.tabModeration },
            { id: "standings", label: t.admin.tabStandings },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "cursor-pointer rounded-md px-4 py-2 font-display text-xs font-bold tracking-wider uppercase transition-colors",
              activeTab === tab.id
                ? "bg-f1-red text-white"
                : "border border-f1-border bg-f1-surface text-f1-text-secondary hover:text-f1-text"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === "overview" ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {kpiItems.map((item) => (
              <Card key={item.label} variant="bracket" className="p-5">
                <p className="font-display text-xs font-bold tracking-wider text-f1-text-muted uppercase">
                  {item.label}
                </p>
                <p className="mt-2 font-mono text-3xl font-black text-f1-text tabular-nums">
                  {typeof item.value === "number"
                    ? item.value.toLocaleString()
                    : item.value}
                </p>
              </Card>
            ))}
          </div>

          {apiSnapshot ? (
            <Card variant="red" className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-base font-black text-f1-text">
                  Live F1 API Snapshot ({apiSnapshot.source})
                </h2>
                <span className="font-mono text-xs text-f1-text-muted">
                  {apiSnapshot.fetchedAt}
                </span>
              </div>
              {apiSnapshot.latestSession ? (
                <p className="mt-2 text-xs text-f1-text-secondary">
                  Latest OpenF1 Session: {apiSnapshot.latestSession.meetingName} —{" "}
                  {apiSnapshot.latestSession.sessionName} (
                  {apiSnapshot.latestSession.countryName})
                </p>
              ) : null}
            </Card>
          ) : null}
        </div>
      ) : null}

      {/* TAB 2: POST MODERATION */}
      {activeTab === "moderation" ? (
        <Card variant="default" className="divide-y divide-f1-border p-0">
          {posts.map((post) => (
            <div
              key={post.id}
              className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs">
                  {post.isPinned ? (
                    <span className="rounded bg-f1-red px-1.5 py-0.5 font-display text-[10px] font-black text-white uppercase">
                      PINNED
                    </span>
                  ) : null}
                  <span className="font-mono uppercase text-f1-text-muted">
                    {post.category}
                  </span>
                  <span className="text-f1-text-secondary">
                    · {post.authorName}
                  </span>
                </div>
                <p className="mt-1 truncate font-display text-sm font-bold text-f1-text">
                  {post.title}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => void handleTogglePin(post)}
                >
                  {post.isPinned ? t.admin.unpinPost : t.admin.pinPost}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-f1-red hover:bg-f1-red/10 hover:text-f1-red"
                  onClick={() => void handleDeletePost(post.id)}
                >
                  {t.admin.deletePost}
                </Button>
              </div>
            </div>
          ))}
        </Card>
      ) : null}

      {/* TAB 3: RACES & STANDINGS */}
      {activeTab === "standings" ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card variant="default" className="p-5">
            <h2 className="mb-3 font-display text-sm font-black tracking-wider text-f1-text uppercase">
              Grand Prix Status Control
            </h2>
            <div className="divide-y divide-f1-border">
              {races.map((race) => (
                <div
                  key={race.id}
                  className="flex items-center justify-between gap-3 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <span className="font-mono font-bold text-f1-red">
                      R{String(race.round).padStart(2, "0")}
                    </span>{" "}
                    <span className="font-display font-bold text-f1-text">
                      {race.name}
                    </span>
                  </div>
                  <select
                    aria-label={`${race.name} ${t.admin.updateStatus}`}
                    value={race.status}
                    onChange={(e) =>
                      void handleRaceStatus(
                        race.id,
                        e.target.value as RaceStatus
                      )
                    }
                    className="rounded border border-f1-border bg-f1-bg-alt px-2 py-1 font-mono text-xs text-f1-text"
                  >
                    <option value="upcoming">upcoming</option>
                    <option value="live">live</option>
                    <option value="completed">completed</option>
                  </select>
                </div>
              ))}
            </div>
          </Card>

          <Card variant="default" className="p-5">
            <h2 className="mb-3 font-display text-sm font-black tracking-wider text-f1-text uppercase">
              Driver Standings Quick Adjust
            </h2>
            <div className="divide-y divide-f1-border">
              {drivers.slice(0, 8).map((driver, idx) => (
                <div
                  key={driver.id}
                  className="flex items-center justify-between gap-3 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <span className="font-mono font-bold text-f1-text-muted">
                      P{idx + 1}
                    </span>{" "}
                    <span className="font-display font-bold text-f1-text">
                      {driver.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleAdjustPoints(driver, -1)}
                      className="h-6 w-6 cursor-pointer rounded border border-f1-border bg-f1-bg-alt font-mono font-bold hover:border-f1-red"
                    >
                      -
                    </button>
                    <span className="w-12 text-center font-mono font-black text-f1-text tabular-nums">
                      {driver.points}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleAdjustPoints(driver, 1)}
                      className="h-6 w-6 cursor-pointer rounded border border-f1-border bg-f1-bg-alt font-mono font-bold hover:border-f1-red"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
