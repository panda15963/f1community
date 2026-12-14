import type { Metadata } from "next";
import { AdminDashboard } from "@/features/admin/components/AdminDashboard";
import { getAdminDashboardStats } from "@/features/admin/services/adminService";
import { getPosts } from "@/features/community/services/postService";
import { getDrivers } from "@/features/driver/services/driverService";
import { getRacesBySeason } from "@/features/race/services/raceService";
import { CURRENT_F1_SEASON } from "@/lib/constants/f1";

export const metadata: Metadata = {
  title: "Race Control Admin",
};

export default async function AdminPage() {
  const [stats, posts, races, drivers] = await Promise.all([
    getAdminDashboardStats(),
    getPosts(),
    getRacesBySeason(CURRENT_F1_SEASON),
    getDrivers(),
  ]);

  return (
    <AdminDashboard
      stats={stats}
      initialPosts={posts}
      initialRaces={races}
      initialDrivers={drivers}
    />
  );
}
