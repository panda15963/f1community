export interface AdminDashboardStats {
  totalUsers: number;
  totalPosts: number;
  pendingReports: number;
}

export async function getAdminDashboardStats(): Promise<AdminDashboardStats> {
  // TODO: Replace with Supabase aggregate queries (admin-only)
  return {
    totalUsers: 0,
    totalPosts: 0,
    pendingReports: 0,
  };
}
