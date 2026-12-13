import type { Metadata } from "next";
import { PageHeader } from "@/components/common/PageHeader";
import { AdminDashboard } from "@/features/admin/components/AdminDashboard";
import { getAdminDashboardStats } from "@/features/admin/services/adminService";

export const metadata: Metadata = {
  title: "관리자 대시보드",
};

export default async function AdminPage() {
  const stats = await getAdminDashboardStats();

  return (
    <div>
      <PageHeader
        title="관리자 대시보드"
        description="회원, 게시글, 신고 현황을 관리하는 영역입니다."
      />
      <AdminDashboard stats={stats} />
    </div>
  );
}
