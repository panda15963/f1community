import type { User } from "@supabase/supabase-js";
import { hasSupabaseEnv } from "@/config/env";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { ActionResult } from "@/types/common";
import type {
  AuthUser,
  ForgotPasswordInput,
  LoginInput,
  SignupInput,
} from "../types/auth";

const MISSING_ENV_ERROR =
  "Supabase environment variables are not configured yet. Copy .env.example to .env.local and add your Supabase URL and key.";

export function mapSupabaseUser(user: User): AuthUser {
  const metadata = user.user_metadata as
    | {
        nickname?: string;
        avatar_url?: string;
        favorite_team_id?: string;
        role?: AuthUser["role"];
      }
    | undefined;
  const fallbackName = user.email?.split("@")[0] ?? "Driver";

  return {
    id: user.id,
    email: user.email ?? "",
    nickname: metadata?.nickname?.trim() || fallbackName,
    avatarUrl: metadata?.avatar_url,
    favoriteTeamId: metadata?.favorite_team_id,
    role: metadata?.role ?? "user",
  };
}

export async function getCurrentAuthUser(): Promise<AuthUser | null> {
  if (!hasSupabaseEnv()) return null;

  const supabase = createSupabaseBrowserClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return user ? mapSupabaseUser(user) : null;
}

export async function signInWithEmail(
  input: LoginInput
): Promise<ActionResult<AuthUser>> {
  if (!hasSupabaseEnv()) {
    return { error: MISSING_ENV_ERROR };
  }

  const supabase = createSupabaseBrowserClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: input.email.trim(),
    password: input.password,
  });

  if (error || !data.user) {
    return { error: error?.message ?? "Failed to sign in." };
  }

  return { data: mapSupabaseUser(data.user) };
}

export async function signUpWithEmail(
  input: SignupInput
): Promise<ActionResult<AuthUser>> {
  if (!hasSupabaseEnv()) {
    return { error: MISSING_ENV_ERROR };
  }

  const supabase = createSupabaseBrowserClient();
  const redirectTo =
    typeof window !== "undefined"
      ? `${window.location.origin}/auth/callback`
      : undefined;

  const { data, error } = await supabase.auth.signUp({
    email: input.email.trim(),
    password: input.password,
    options: {
      emailRedirectTo: redirectTo,
      data: {
        nickname: input.nickname.trim(),
      },
    },
  });

  if (error) {
    return { error: error.message };
  }

  return {
    data: data.user ? mapSupabaseUser(data.user) : undefined,
  };
}

export async function requestPasswordReset(
  input: ForgotPasswordInput
): Promise<ActionResult> {
  if (!hasSupabaseEnv()) {
    return { error: MISSING_ENV_ERROR };
  }

  const supabase = createSupabaseBrowserClient();
  const redirectTo =
    typeof window !== "undefined"
      ? `${window.location.origin}/auth/callback?next=/`
      : undefined;

  const { error } = await supabase.auth.resetPasswordForEmail(
    input.email.trim(),
    { redirectTo }
  );

  if (error) {
    return { error: error.message };
  }

  return {};
}

export async function updateUserProfile(input: {
  nickname?: string;
  favoriteTeamId?: string | null;
}): Promise<ActionResult<AuthUser>> {
  if (!hasSupabaseEnv()) {
    return {};
  }

  const supabase = createSupabaseBrowserClient();
  const { data, error } = await supabase.auth.updateUser({
    data: {
      ...(input.nickname !== undefined ? { nickname: input.nickname.trim() } : {}),
      favorite_team_id: input.favoriteTeamId ?? null,
    },
  });

  if (error || !data.user) {
    return { error: error?.message ?? "Failed to update profile." };
  }

  await supabase
    .from("profiles")
    .update({
      ...(input.nickname !== undefined ? { nickname: input.nickname.trim() } : {}),
      favorite_team_id: input.favoriteTeamId ?? null,
    })
    .eq("id", data.user.id);

  return { data: mapSupabaseUser(data.user) };
}

export async function signOut(): Promise<ActionResult> {
  if (!hasSupabaseEnv()) {
    return {};
  }

  const supabase = createSupabaseBrowserClient();
  const { error } = await supabase.auth.signOut();

  if (error) {
    return { error: error.message };
  }

  return {};
}
