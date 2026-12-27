"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Card } from "@/components/common/Card";
import { PageHeader } from "@/components/common/PageHeader";
import { LiveRaceChat } from "@/features/live/components/LiveRaceChat";
import { TeamLogoBadge } from "@/features/team/components/TeamLogoBadge";
import { cn } from "@/lib/utils/cn";
import { useTeamFlair } from "@/stores/flairStore";
import { useI18n } from "@/stores/localeStore";
import {
  GENERAL_LOUNGE_ROOMS,
  getLoungeRoomById,
  TEAM_LOUNGE_ROOMS,
} from "../constants/loungeRooms";
import { CommunityPollWidget } from "./CommunityPollWidget";
import { DirectMessagesPanel } from "./DirectMessagesPanel";

type LoungeTab = "rooms" | "dm" | "polls";

interface PaddockLoungeContentProps {
  initialTab: LoungeTab;
  initialTo: string | null;
  initialRoomId: string;
}

export function PaddockLoungeView() {
  const searchParams = useSearchParams();
  const initialTabParam = searchParams.get("tab");
  const initialTo = searchParams.get("to");
  const initialRoomParam = searchParams.get("room");

  const initialTab: LoungeTab =
    initialTabParam === "dm" || initialTo
      ? "dm"
      : initialTabParam === "polls"
        ? "polls"
        : "rooms";

  const initialRoomId = initialRoomParam
    ? getLoungeRoomById(initialRoomParam).id
    : GENERAL_LOUNGE_ROOMS[0].id;

  const queryKey = `${initialTab}|${initialTo ?? ""}|${initialRoomId}`;

  return (
    <PaddockLoungeContent
      key={queryKey}
      initialTab={initialTab}
      initialTo={initialTo}
      initialRoomId={initialRoomId}
    />
  );
}

function PaddockLoungeContent({
  initialTab,
  initialTo,
  initialRoomId,
}: PaddockLoungeContentProps) {
  const { locale } = useI18n();
  const isKo = locale === "ko";
  const { favoriteTeamId } = useTeamFlair();

  const [activeTab, setActiveTab] = useState<LoungeTab>(initialTab);
  const [selectedRoomId, setSelectedRoomId] = useState<string>(initialRoomId);

  const activeRoom = getLoungeRoomById(selectedRoomId);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={isKo ? "실시간 패독 소셜 허브" : "LIVE PADDOCK SOCIAL HUB"}
        title={isKo ? "패독 라운지" : "Paddock Lounge"}
        description={
          isKo
            ? "전체 레이스 중계방·11개 컨스트럭터 팬 라운지 실시간 채팅, 1:1 메시지, DB 연동 팬 투표를 한곳에서 즐겨보세요."
            : "Jump into live race watchrooms, 11 constructor fan lounges, 1:1 direct messages, and live community fan polls."
        }
      />

      {/* Primary Mode Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-f1-border pb-3">
        {(
          [
            {
              key: "rooms",
              labelKo: "멀티 채팅방 (14)",
              labelEn: "Chat Rooms (14)",
            },
            {
              key: "dm",
              labelKo: "1:1 메시지 (DM)",
              labelEn: "Direct Messages",
            },
            {
              key: "polls",
              labelKo: "실시간 팬 투표",
              labelEn: "Live Fan Polls",
            },
          ] as const
        ).map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                "cursor-pointer rounded-lg border px-4 py-2 font-display text-xs font-black tracking-wider uppercase transition-colors",
                isActive
                  ? "border-f1-red bg-f1-red text-white"
                  : "border-f1-border bg-f1-surface text-f1-text-secondary hover:border-f1-red hover:text-f1-text"
              )}
            >
              {isKo ? tab.labelKo : tab.labelEn}
            </button>
          );
        })}

        {favoriteTeamId && activeTab === "rooms" ? (
          <button
            type="button"
            onClick={() => setSelectedRoomId(`team-${favoriteTeamId}`)}
            className="ml-auto cursor-pointer rounded-lg border border-f1-border bg-f1-bg-alt px-3 py-2 font-mono text-[11px] font-bold text-f1-text-secondary hover:border-f1-red hover:text-f1-red"
          >
            {isKo ? "내 응원 팀방 바로가기 →" : "Jump to My Team Room →"}
          </button>
        ) : null}
      </div>

      {/* Tab 1: Multi-Room Chat */}
      {activeTab === "rooms" ? (
        <div className="space-y-4 lg:space-y-0">
          {/* Mobile Horizontal Room Strip (< lg) so chat stays immediately above the fold */}
          <div className="space-y-2 lg:hidden">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {GENERAL_LOUNGE_ROOMS.map((room) => {
                const isSelected = room.id === activeRoom.id;
                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => setSelectedRoomId(room.id)}
                    className={cn(
                      "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 font-display text-xs font-bold transition-colors",
                      isSelected
                        ? "border-f1-red bg-f1-red text-white"
                        : "border-f1-border bg-f1-surface text-f1-text-secondary"
                    )}
                  >
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{
                        backgroundColor: isSelected ? "#FFFFFF" : room.colorHex,
                      }}
                    />
                    <span>{isKo ? room.nameKo : room.nameEn}</span>
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {TEAM_LOUNGE_ROOMS.map((room) => {
                const isSelected = room.id === activeRoom.id;
                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => setSelectedRoomId(room.id)}
                    className={cn(
                      "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 font-display text-[11px] font-bold transition-colors",
                      isSelected
                        ? "border-f1-red bg-f1-red/15 text-f1-red"
                        : "border-f1-border bg-f1-bg-alt text-f1-text-secondary"
                    )}
                  >
                    {room.teamId ? (
                      <TeamLogoBadge
                        teamId={room.teamId}
                        teamName={room.nameEn}
                        colorHex={room.colorHex}
                        size="sm"
                        className="h-5 w-5 rounded-full"
                      />
                    ) : null}
                    <span>{isKo ? room.nameKo.replace(" 팬 라운지", "") : room.nameEn.replace(" Fan Room", "")}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Desktop Room Directory */}
            <Card
              variant="default"
              className="hidden space-y-4 p-4 lg:col-span-4 lg:block xl:col-span-3"
            >
            <div>
              <p className="mb-2 font-mono text-[10px] font-bold tracking-[0.16em] text-f1-red uppercase">
                {isKo ? "오픈 라운지" : "OPEN CHANNELS"}
              </p>
              <div className="space-y-1.5">
                {GENERAL_LOUNGE_ROOMS.map((room) => {
                  const isSelected = room.id === activeRoom.id;
                  return (
                    <button
                      key={room.id}
                      type="button"
                      onClick={() => setSelectedRoomId(room.id)}
                      className={cn(
                        "flex w-full cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2.5 text-left transition-colors",
                        isSelected
                          ? "border-f1-red bg-f1-red/10 text-f1-text"
                          : "border-f1-border bg-f1-bg-alt text-f1-text-secondary hover:border-f1-border-strong hover:text-f1-text"
                      )}
                    >
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: room.colorHex }}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-display text-xs font-black">
                          {isKo ? room.nameKo : room.nameEn}
                        </div>
                        <div className="truncate text-[10px] text-f1-text-muted">
                          {isKo ? room.descriptionKo : room.descriptionEn}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-f1-border pt-3">
              <p className="mb-2 font-mono text-[10px] font-bold tracking-[0.16em] text-f1-text-muted uppercase">
                {isKo ? "11개 팀별 팬 라운지" : "11 TEAM FAN ROOMS"}
              </p>
              <div className="grid max-h-[340px] grid-cols-1 gap-1.5 overflow-y-auto pr-0.5 sm:grid-cols-2 lg:grid-cols-1">
                {TEAM_LOUNGE_ROOMS.map((room) => {
                  const isSelected = room.id === activeRoom.id;
                  return (
                    <button
                      key={room.id}
                      type="button"
                      onClick={() => setSelectedRoomId(room.id)}
                      className={cn(
                        "flex w-full cursor-pointer items-center gap-2.5 rounded-lg border px-2.5 py-2 text-left transition-colors",
                        isSelected
                          ? "border-f1-red bg-f1-red/10 text-f1-text"
                          : "border-f1-border bg-f1-bg-alt text-f1-text-secondary hover:border-f1-border-strong hover:text-f1-text"
                      )}
                    >
                      {room.teamId ? (
                        <TeamLogoBadge
                          teamId={room.teamId}
                          teamName={room.nameEn}
                          colorHex={room.colorHex}
                          size="sm"
                          className="h-7 w-7 rounded-lg"
                        />
                      ) : null}
                      <span className="truncate font-display text-xs font-bold">
                        {isKo ? room.nameKo : room.nameEn}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </Card>

          {/* Active Chat Room */}
          <div className="space-y-4 lg:col-span-8 xl:col-span-6">
            <LiveRaceChat
              key={activeRoom.id}
              roomId={activeRoom.id}
              roomTitle={isKo ? activeRoom.nameKo : activeRoom.nameEn}
              roomSubtitle={
                isKo ? activeRoom.descriptionKo : activeRoom.descriptionEn
              }
              accentColor={activeRoom.colorHex}
              tall
            />
          </div>

          {/* Right Live Poll Sidebar on xl */}
          <div className="space-y-4 lg:col-span-12 xl:col-span-3">
            <CommunityPollWidget mode="compact" />
            <Card variant="default" className="space-y-2 p-4 text-xs">
              <h3 className="font-display text-xs font-black tracking-wider text-f1-text uppercase">
                {isKo ? "패독 소통 팁" : "Paddock Tips"}
              </h3>
              <ul className="space-y-1.5 text-f1-text-secondary">
                <li>
                  •{" "}
                  {isKo
                    ? "닉네임을 클릭하면 공개 프로필을 보고 1:1 DM을 보낼 수 있습니다."
                    : "Click any member's nickname to view their profile or send a 1:1 DM."}
                </li>
                <li>
                  •{" "}
                  {isKo
                    ? "메시지 오른쪽 @ 버튼을 누르면 바로 멘션 답장을 입력할 수 있습니다."
                    : "Click @ on any chat message to mention that fan quickly."}
                </li>
              </ul>
            </Card>
          </div>
          </div>
        </div>
      ) : null}

      {/* Tab 2: 1:1 Direct Messages */}
      {activeTab === "dm" ? (
        <DirectMessagesPanel initialPartnerId={initialTo} />
      ) : null}

      {/* Tab 3: Live DB Fan Polls */}
      {activeTab === "polls" ? <CommunityPollWidget mode="grid" /> : null}
    </div>
  );
}
