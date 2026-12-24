import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { PageLoadingSkeleton } from "@/components/common/PageLoadingSkeleton";
import { isOwnerAdminEmail } from "@/config/admin";
import { hasSupabaseEnv } from "@/config/env";
import { AdminDashboard } from "@/features/admin/components/AdminDashboard";
import {
  EMPTY_ADMIN_BUNDLE,
  getAdminConsoleBundle,
} from "@/features/admin/services/adminService";
import { getPosts } from "@/features/community/services/postService";
import { getDrivers } from "@/features/driver/services/driverService";
import { getRacesBySeason } from "@/features/race/services/raceService";
import { getTeams } from "@/features/team/services/teamService";
import { writeAuditLog } from "@/lib/audit/writeAuditLog";
import { NEXT_F1_SEASON } from "@/lib/constants/f1";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Race Control Admin",
};

async function AdminContent() {
  await connection();

  let serverClient = null;
  if (hasSupabaseEnv()) {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user || !isOwnerAdminEmail(user.email)) {
      if (user) {
        await writeAuditLog(supabase, {
          category: "security",
          level: "warn",
          action: "admin.access_denied",
          actorId: user.id,
          actorEmail: user.email,
          targetId: "/admin",
          summary: `비인가 계정의 관리자 페이지 접근 차단 (${user.email ?? user.id})`,
        });
      }
      return (
        <AdminDashboard
          key="guest"
          bundle={EMPTY_ADMIN_BUNDLE}
          initialPosts={[]}
          initialRaces={[]}
          initialDrivers={[]}
          initialTeams={[]}
          serverAuthorized={false}
        />
      );
    }
    serverClient = supabase;
  }

  const [bundle, posts, races, drivers, teams] = await Promise.all([
    getAdminConsoleBundle(serverClient),
    getPosts(),
    getRacesBySeason(NEXT_F1_SEASON),
    getDrivers(),
    getTeams(),
  ]);

  const serverNowIso = new Date().toISOString();

  return (
    <AdminDashboard
      key={`authorized-${serverNowIso}`}
      bundle={bundle}
      initialPosts={posts}
      initialRaces={races}
      initialDrivers={drivers}
      initialTeams={teams}
      serverNowIso={serverNowIso}
      serverAuthorized
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="px-4 py-8 sm:px-6 lg:px-10">
          <PageLoadingSkeleton />
        </div>
      }
    >
      <AdminContent />
    </Suspense>
  );
}
