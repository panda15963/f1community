export type MembershipPlanId = "free" | "pro" | "vip";
export type BillingCycle = "monthly" | "yearly";
export type Web3Chain = "ethereum" | "solana";

export interface AuthUser {
  id: string;
  email: string;
  nickname?: string;
  avatarUrl?: string;
  favoriteTeamId?: string;
  role: "user" | "admin";
  plan?: MembershipPlanId;
  billingCycle?: BillingCycle;
  providers?: string[];
  walletAddress?: string;
  walletChain?: Web3Chain;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface SignupInput {
  email: string;
  password: string;
  confirmPassword?: string;
  nickname: string;
  avatarUrl?: string | null;
  favoriteTeamId?: string | null;
  acceptTerms?: boolean;
}

export interface SignupResult {
  user?: AuthUser;
  needsEmailVerification: boolean;
}

export interface ForgotPasswordInput {
  email: string;
}

export interface ResetPasswordInput {
  password: string;
  confirmPassword: string;
}
