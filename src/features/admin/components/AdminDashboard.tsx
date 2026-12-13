import { Card } from "@/components/common/Card";
import type { AdminDashboardStats } from "../services/adminService";

interface AdminDashboardProps {
  stats: AdminDashboardStats;
}

export function AdminDashboard({ stats }: AdminDashboardProps) {
  const items = [
    { label: "전체 회원", value: stats.totalUsers },
    { label: "전체 게시글", value: stats.totalPosts },
    { label: "처리 대기 신고", value: stats.pendingReports },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {items.map((item) => (
        <Card key={item.label}>
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            {item.label}
          </p>
          <p className="mt-2 text-2xl font-bold text-zinc-900 dark:text-zinc-50">
            {item.value.toLocaleString()}
          </p>
        </Card>
      ))}
    </div>
  );
}
