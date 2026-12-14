export interface AuthUser {
  id: string;
  email: string;
  nickname?: string;
  avatarUrl?: string;
  favoriteTeamId?: string;
  role: "user" | "admin";
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface SignupInput {
  email: string;
  password: string;
  nickname: string;
}

export interface ForgotPasswordInput {
  email: string;
}
