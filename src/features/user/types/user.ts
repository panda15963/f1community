import type { BaseEntity } from "@/types/common";

export interface UserProfile extends BaseEntity {
  email: string;
  nickname: string;
  avatarUrl?: string;
  favoriteDriverId?: string;
  favoriteTeamId?: string;
  role: "user" | "admin";
}
