import { Capacitor } from "@capacitor/core";
import type {
  EthereumWallet,
  SolanaWallet,
  User,
} from "@supabase/supabase-js";
import { isOwnerAdminEmail } from "@/config/admin";
import { hasSupabaseEnv } from "@/config/env";
import { DEFAULT_AVATAR_URL } from "@/lib/constants/f1";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { ActionResult } from "@/types/common";
import type {
  AuthUser,
  BillingCycle,
  ForgotPasswordInput,
  LoginInput,
  MembershipPlanId,
  SignupInput,
  SignupResult,
  Web3Chain,
} from "../types/auth";

const MISSING_ENV_ERROR =
  "Supabase environment variables are not configured yet. Copy .env.example to .env.local and add your Supabase URL and key.";

export type SocialOAuthProvider = "google" | "kakao";
export const NATIVE_OAUTH_FINISHED_EVENT = "f1:native-oauth-finished";

export function supportsNativeInAppOAuth(): boolean {
  if (typeof window === "undefined") return false;
  const win = window as Window & {
    androidBridge?: unknown;
    Capacitor?: {
      isNativePlatform?: () => boolean;
      isPluginAvailable?: (name: string) => boolean;
      Plugins?: Record<string, unknown>;
      PluginHeaders?: Array<{ name?: string }>;
    };
  };
  const isNative = Boolean(
    Capacitor.isNativePlatform() ||
      win.Capacitor?.isNativePlatform?.() ||
      win.androidBridge
  );
  if (!isNative) return false;

  const hasPlugin = (name: string) =>
    Capacitor.isPluginAvailable(name) ||
    Boolean(win.Capacitor?.isPluginAvailable?.(name)) ||
    Boolean(win.Capacitor?.Plugins?.[name]) ||
    Boolean(win.Capacitor?.PluginHeaders?.some((h) => h.name === name));

  return hasPlugin("Browser") && hasPlugin("App");
}

export async function openInAppAuthBrowser(url: string): Promise<void> {
  const { Browser } = await import("@capacitor/browser");
  const handle = await Browser.addListener("browserFinished", () => {
    void handle.remove();
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent(NATIVE_OAUTH_FINISHED_EVENT));
    }
  });
  await Browser.open({
    url,
    toolbarColor: "#15151E",
    presentationStyle: "popover",
  });
}

export function shortenWalletAddress(address: string): string {
  const trimmed = address.trim();
  if (trimmed.length <= 12) return trimmed;
  return `${trimmed.slice(0, 6)}…${trimmed.slice(-4)}`;
}

export function mapSupabaseUser(user: User): AuthUser {
  const metadata = user.user_metadata as
    | {
        nickname?: string;
        full_name?: string;
        name?: string;
        preferred_username?: string;
        user_name?: string;
        avatar_url?: string;
        picture?: string;
        favorite_team_id?: string;
        role?: AuthUser["role"];
        plan?: MembershipPlanId;
        plan_billing_cycle?: BillingCycle;
        address?: string;
        custom_claims?: {
          address?: string;
          chain?: string;
        };
      }
    | undefined;

  const web3Identity = Array.isArray(user.identities)
    ? user.identities.find((identity) => identity.provider === "web3")
    : undefined;
  const web3IdentityData = web3Identity?.identity_data as
    | {
        address?: string;
        custom_claims?: {
          address?: string;
          chain?: string;
        };
      }
    | undefined;

  const walletAddress =
    metadata?.custom_claims?.address?.trim() ||
    metadata?.address?.trim() ||
    web3IdentityData?.custom_claims?.address?.trim() ||
    web3IdentityData?.address?.trim() ||
    undefined;

  const rawChain =
    metadata?.custom_claims?.chain ||
    web3IdentityData?.custom_claims?.chain ||
    undefined;
  const walletChain: Web3Chain | undefined =
    rawChain === "ethereum" || rawChain === "solana"
      ? rawChain
      : walletAddress
        ? walletAddress.startsWith("0x")
          ? "ethereum"
          : "solana"
        : undefined;

  const fallbackName =
    user.email?.split("@")[0] ||
    (walletAddress ? shortenWalletAddress(walletAddress) : "Driver");
  const resolvedNickname =
    metadata?.nickname?.trim() ||
    metadata?.full_name?.trim() ||
    metadata?.name?.trim() ||
    metadata?.preferred_username?.trim() ||
    metadata?.user_name?.trim() ||
    fallbackName;
  const resolvedAvatar =
    metadata?.avatar_url?.trim() ||
    metadata?.picture?.trim() ||
    DEFAULT_AVATAR_URL;

  const identityProviders = Array.isArray(user.identities)
    ? user.identities
        .map((identity) => identity.provider)
        .filter((p): p is string => Boolean(p))
    : [];
  const metaProviders = Array.isArray(
    (user.app_metadata as { providers?: unknown } | undefined)?.providers
  )
    ? (
        (user.app_metadata as { providers?: string[] }).providers ?? []
      ).filter(Boolean)
    : [];
  const providers = Array.from(
    new Set([...identityProviders, ...metaProviders])
  );

  const isOwner = isOwnerAdminEmail(user.email);

  return {
    id: user.id,
    email: user.email ?? "",
    nickname: resolvedNickname,
    avatarUrl: resolvedAvatar,
    favoriteTeamId: metadata?.favorite_team_id,
    role: isOwner ? "admin" : "user",
    plan: metadata?.plan ?? "free",
    billingCycle: metadata?.plan_billing_cycle ?? "monthly",
    providers,
    walletAddress,
    walletChain,
  };
}

function buildOAuthOptions(
  provider: SocialOAuthProvider,
  nextPath: string,
  useNativeFlow: boolean
) {
  const safeNext = nextPath.startsWith("/") ? nextPath : "/";
  const nativeQuery = useNativeFlow ? "&native=1" : "";
  const redirectTo =
    typeof window !== "undefined"
      ? `${window.location.origin}/auth/callback?flow=oauth${nativeQuery}&next=${encodeURIComponent(safeNext)}`
      : undefined;
  return {
    redirectTo,
    ...(useNativeFlow ? { skipBrowserRedirect: true } : {}),
    ...(provider === "google"
      ? { queryParams: { prompt: "select_account" } }
      : {}),
  };
}

function buildNativeStartUrl(authorizeUrl: string, nextPath: string): string {
  const safeNext = nextPath.startsWith("/") ? nextPath : "/";
  return `${window.location.origin}/auth/native-start?url=${encodeURIComponent(authorizeUrl)}&next=${encodeURIComponent(safeNext)}`;
}

export async function linkOAuthProvider(
  provider: SocialOAuthProvider,
  nextPath = "/profile"
): Promise<ActionResult<null>> {
  if (!hasSupabaseEnv()) return { error: MISSING_ENV_ERROR };
  const supabase = createSupabaseBrowserClient();
  const useNativeFlow = supportsNativeInAppOAuth();
  const { data, error } = await supabase.auth.linkIdentity({
    provider,
    options: buildOAuthOptions(provider, nextPath, useNativeFlow),
  });
  if (error) return { error: error.message };
  if (useNativeFlow && data?.url) {
    try {
      await openInAppAuthBrowser(buildNativeStartUrl(data.url, nextPath));
    } catch (err) {
      return {
        error:
          err instanceof Error ? err.message : "Failed to open auth browser.",
      };
    }
  }
  return { data: null };
}

export async function signInWithOAuthProvider(
  provider: SocialOAuthProvider,
  nextPath = "/"
): Promise<ActionResult<null>> {
  if (!hasSupabaseEnv()) return { error: MISSING_ENV_ERROR };
  const supabase = createSupabaseBrowserClient();
  const useNativeFlow = supportsNativeInAppOAuth();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: buildOAuthOptions(provider, nextPath, useNativeFlow),
  });
  if (error) return { error: error.message };
  if (useNativeFlow && data?.url) {
    try {
      await openInAppAuthBrowser(buildNativeStartUrl(data.url, nextPath));
    } catch (err) {
      return {
        error:
          err instanceof Error ? err.message : "Failed to open auth browser.",
      };
    }
  }
  return { data: null };
}

type BrowserEthereumProvider = EthereumWallet & {
  isMetaMask?: boolean;
  isBraveWallet?: boolean;
  providers?: BrowserEthereumProvider[];
};

type BrowserSolanaProvider = Omit<SolanaWallet, "signMessage"> & {
  isPhantom?: boolean;
  connect?: () => Promise<unknown>;
  signMessage?: (
    message: Uint8Array,
    encoding?: string
  ) => Promise<Uint8Array | { signature: Uint8Array }>;
};

type Web3Window = Window & {
  ethereum?: BrowserEthereumProvider;
  phantom?: {
    ethereum?: BrowserEthereumProvider;
    solana?: BrowserSolanaProvider;
  };
  solana?: BrowserSolanaProvider;
  solflare?: BrowserSolanaProvider;
  braveSolana?: BrowserSolanaProvider;
};

function resolveEthereumWallet(): EthereumWallet | null {
  if (typeof window === "undefined") return null;
  const win = window as Web3Window;
  const eth = win.ethereum ?? win.phantom?.ethereum;
  if (!eth || typeof eth !== "object") return null;

  if (Array.isArray(eth.providers) && eth.providers.length > 0) {
    const preferred =
      eth.providers.find(
        (p) =>
          p?.isMetaMask &&
          !p?.isBraveWallet &&
          typeof p.request === "function"
      ) ?? eth.providers.find((p) => typeof p?.request === "function");
    if (preferred) return preferred;
  }

  return typeof eth.request === "function" ? eth : null;
}

function resolveSolanaWallet(): BrowserSolanaProvider | null {
  if (typeof window === "undefined") return null;
  const win = window as Web3Window;
  const candidates = [
    win.phantom?.solana,
    win.solana,
    win.solflare,
    win.braveSolana,
  ];
  for (const wallet of candidates) {
    if (
      wallet &&
      typeof wallet === "object" &&
      (typeof wallet.signIn === "function" ||
        typeof wallet.signMessage === "function")
    ) {
      return wallet;
    }
  }
  return null;
}

function classifyWeb3Error(err: unknown, chain: Web3Chain): string {
  const code =
    typeof err === "object" && err !== null && "code" in err
      ? (err as { code?: unknown }).code
      : undefined;
  const rawMessage =
    err instanceof Error
      ? err.message
      : typeof err === "object" && err !== null && "message" in err
        ? String((err as { message?: unknown }).message ?? "")
        : String(err ?? "");
  const lower = rawMessage.toLowerCase();

  if (
    code === 4001 ||
    code === "ACTION_REJECTED" ||
    lower.includes("user rejected") ||
    lower.includes("rejected the request") ||
    lower.includes("user denied") ||
    lower.includes("cancelled") ||
    lower.includes("canceled")
  ) {
    return "wallet_rejected";
  }

  if (
    lower.includes("web3") &&
    (lower.includes("disabled") ||
      lower.includes("not enabled") ||
      lower.includes("unsupported provider"))
  ) {
    return "wallet_provider_disabled";
  }

  if (
    lower.includes("provider is not enabled") ||
    lower.includes("unsupported provider")
  ) {
    return "wallet_provider_disabled";
  }

  if (lower.includes("no compatible") && lower.includes("wallet")) {
    return `wallet_not_found:${chain}`;
  }

  return rawMessage || "Failed to sign in with wallet.";
}

const WEB3_SIGN_IN_STATEMENT = "Sign in to F1 Community Paddock";

export async function signInWithWeb3Wallet(
  chain: Web3Chain
): Promise<ActionResult<AuthUser>> {
  if (!hasSupabaseEnv()) return { error: MISSING_ENV_ERROR };

  const supabase = createSupabaseBrowserClient();

  try {
    if (chain === "ethereum") {
      const wallet = resolveEthereumWallet();
      if (!wallet) {
        return { error: "wallet_not_found:ethereum" };
      }
      const { data, error } = await supabase.auth.signInWithWeb3({
        chain: "ethereum",
        wallet,
        statement: WEB3_SIGN_IN_STATEMENT,
      });
      if (error) {
        return { error: classifyWeb3Error(error, "ethereum") };
      }
      if (!data?.user) {
        return { error: "Failed to verify Ethereum wallet session." };
      }
      return { data: await fetchEnrichedAuthUser(data.user) };
    }

    const rawSolanaWallet = resolveSolanaWallet();
    if (!rawSolanaWallet) {
      return { error: "wallet_not_found:solana" };
    }

    // If wallet falls back to signMessage() instead of SIWS signIn(), ensure it is connected first
    if (
      typeof rawSolanaWallet.signIn !== "function" &&
      !rawSolanaWallet.publicKey &&
      typeof rawSolanaWallet.connect === "function"
    ) {
      await rawSolanaWallet.connect();
    }

    const adaptedSolanaWallet: SolanaWallet = {
      signIn: rawSolanaWallet.signIn
        ? (...inputs) => rawSolanaWallet.signIn!(...inputs)
        : undefined,
      publicKey: rawSolanaWallet.publicKey ?? null,
      signMessage: rawSolanaWallet.signMessage
        ? async (msg, encoding) => {
            const res = await rawSolanaWallet.signMessage!(msg, encoding);
            return res instanceof Uint8Array ? res : res.signature;
          }
        : undefined,
    };

    const { data, error } = await supabase.auth.signInWithWeb3({
      chain: "solana",
      wallet: adaptedSolanaWallet,
      statement: WEB3_SIGN_IN_STATEMENT,
    });
    if (error) {
      return { error: classifyWeb3Error(error, "solana") };
    }
    if (!data?.user) {
      return { error: "Failed to verify Solana wallet session." };
    }
    return { data: await fetchEnrichedAuthUser(data.user) };
  } catch (err) {
    return { error: classifyWeb3Error(err, chain) };
  }
}

export async function checkNicknameAvailable(
  nickname: string
): Promise<ActionResult<{ available: boolean }>> {
  const trimmed = nickname.trim();
  if (trimmed.length < 2) {
    return { data: { available: false } };
  }

  if (!hasSupabaseEnv()) {
    return { data: { available: true } };
  }

  const supabase = createSupabaseBrowserClient();

  // Prefer SECURITY DEFINER RPC (handles case-insensitive check cleanly)
  const rpcResult = await supabase.rpc("is_nickname_available", {
    candidate: trimmed,
  });

  if (!rpcResult.error && typeof rpcResult.data === "boolean") {
    return { data: { available: rpcResult.data } };
  }

  // Fallback direct query if the 20261215 migration hasn't been executed yet
  const { data, error } = await supabase
    .from("profiles")
    .select("id")
    .ilike("nickname", trimmed)
    .limit(1);

  if (error) {
    return { error: error.message };
  }

  return { data: { available: (data?.length ?? 0) === 0 } };
}

export async function fetchEnrichedAuthUser(user: User): Promise<AuthUser> {
  const base = mapSupabaseUser(user);
  if (!hasSupabaseEnv()) return base;

  try {
    const supabase = createSupabaseBrowserClient();
    const { data, error } = await supabase
      .from("profiles")
      .select(
        "nickname, avatar_url, favorite_team_id, role, plan, plan_billing_cycle"
      )
      .eq("id", user.id)
      .maybeSingle();

    if (error) {
      // Fallback if membership plan columns haven't been migrated yet
      const legacy = await supabase
        .from("profiles")
        .select("nickname, avatar_url, favorite_team_id, role")
        .eq("id", user.id)
        .maybeSingle();
      if (!legacy.data) return base;
      return {
        ...base,
        nickname: legacy.data.nickname?.trim() || base.nickname,
        avatarUrl:
          legacy.data.avatar_url?.trim() || base.avatarUrl || DEFAULT_AVATAR_URL,
        favoriteTeamId: legacy.data.favorite_team_id ?? base.favoriteTeamId,
        role: isOwnerAdminEmail(user.email) ? "admin" : "user",
      };
    }

    if (!data) return base;

    return {
      ...base,
      nickname: data.nickname?.trim() || base.nickname,
      avatarUrl: data.avatar_url?.trim() || base.avatarUrl || DEFAULT_AVATAR_URL,
      favoriteTeamId: data.favorite_team_id ?? base.favoriteTeamId,
      role: isOwnerAdminEmail(user.email) ? "admin" : "user",
      plan: data.plan ?? base.plan ?? "free",
      billingCycle: data.plan_billing_cycle ?? base.billingCycle ?? "monthly",
    };
  } catch {
    return base;
  }
}

export async function getCurrentAuthUser(): Promise<AuthUser | null> {
  if (!hasSupabaseEnv()) return null;

  const supabase = createSupabaseBrowserClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return user ? fetchEnrichedAuthUser(user) : null;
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

  const enriched = await fetchEnrichedAuthUser(data.user);
  return { data: enriched };
}

export async function signUpWithEmail(
  input: SignupInput
): Promise<ActionResult<SignupResult>> {
  if (!hasSupabaseEnv()) {
    return { error: MISSING_ENV_ERROR };
  }

  const supabase = createSupabaseBrowserClient();
  const redirectTo =
    typeof window !== "undefined"
      ? `${window.location.origin}/auth/callback?next=/`
      : undefined;

  const { data, error } = await supabase.auth.signUp({
    email: input.email.trim(),
    password: input.password,
    options: {
      emailRedirectTo: redirectTo,
      data: {
        nickname: input.nickname.trim(),
        avatar_url: input.avatarUrl?.trim() || DEFAULT_AVATAR_URL,
        favorite_team_id: input.favoriteTeamId ?? null,
      },
    },
  });

  if (error) {
    return { error: error.message };
  }

  // When email confirmation is enabled, Supabase returns a user with null session.
  // If an email is already registered with email confirmation enabled, identities is empty.
  if (
    data.user &&
    Array.isArray(data.user.identities) &&
    data.user.identities.length === 0
  ) {
    return {
      error: "already_registered",
    };
  }

  const needsEmailVerification = !data.session;

  return {
    data: {
      user: data.user ? mapSupabaseUser(data.user) : undefined,
      needsEmailVerification,
    },
  };
}

export async function verifySignupOtp(
  email: string,
  token: string
): Promise<ActionResult<AuthUser>> {
  if (!hasSupabaseEnv()) {
    return { error: MISSING_ENV_ERROR };
  }

  const supabase = createSupabaseBrowserClient();
  const { data, error } = await supabase.auth.verifyOtp({
    email: email.trim(),
    token: token.trim(),
    type: "signup",
  });

  if (error || !data.user) {
    return { error: error?.message ?? "Invalid or expired verification code." };
  }

  const enriched = await fetchEnrichedAuthUser(data.user);
  return { data: enriched };
}

export async function resendVerificationEmail(
  email: string
): Promise<ActionResult> {
  if (!hasSupabaseEnv()) {
    return { error: MISSING_ENV_ERROR };
  }

  const supabase = createSupabaseBrowserClient();
  const redirectTo =
    typeof window !== "undefined"
      ? `${window.location.origin}/auth/callback?next=/`
      : undefined;

  const { error } = await supabase.auth.resend({
    type: "signup",
    email: email.trim(),
    options: {
      emailRedirectTo: redirectTo,
    },
  });

  if (error) {
    return { error: error.message };
  }

  return {};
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
      ? `${window.location.origin}/auth/callback?next=/reset-password`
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

export async function updatePassword(
  newPassword: string
): Promise<ActionResult> {
  if (!hasSupabaseEnv()) {
    return { error: MISSING_ENV_ERROR };
  }

  const supabase = createSupabaseBrowserClient();
  const { error } = await supabase.auth.updateUser({
    password: newPassword,
  });

  if (error) {
    return { error: error.message };
  }

  return {};
}

export async function linkEmailAndPassword(
  email: string,
  newPassword: string
): Promise<ActionResult<{ needsEmailVerification: boolean; email: string }>> {
  if (!hasSupabaseEnv()) {
    return { error: MISSING_ENV_ERROR };
  }

  const trimmedEmail = email.trim().toLowerCase();
  const supabase = createSupabaseBrowserClient();
  const redirectTo =
    typeof window !== "undefined"
      ? `${window.location.origin}/auth/callback?flow=oauth&next=/profile`
      : undefined;

  const { data, error } = await supabase.auth.updateUser(
    {
      email: trimmedEmail,
      password: newPassword,
    },
    redirectTo ? { emailRedirectTo: redirectTo } : undefined
  );

  if (error) {
    return { error: error.message };
  }

  const confirmedImmediately =
    data.user?.email?.toLowerCase() === trimmedEmail;

  return {
    data: {
      needsEmailVerification: !confirmedImmediately,
      email: trimmedEmail,
    },
  };
}

export async function updateUserProfile(input: {
  nickname?: string;
  avatarUrl?: string | null;
  favoriteTeamId?: string | null;
}): Promise<ActionResult<AuthUser>> {
  if (!hasSupabaseEnv()) {
    return {};
  }

  const normalizedAvatar =
    input.avatarUrl !== undefined
      ? input.avatarUrl?.trim() || DEFAULT_AVATAR_URL
      : undefined;

  const supabase = createSupabaseBrowserClient();
  const { data, error } = await supabase.auth.updateUser({
    data: {
      ...(input.nickname !== undefined
        ? { nickname: input.nickname.trim() }
        : {}),
      ...(normalizedAvatar !== undefined
        ? { avatar_url: normalizedAvatar }
        : {}),
      favorite_team_id: input.favoriteTeamId ?? null,
    },
  });

  if (error || !data.user) {
    return { error: error?.message ?? "Failed to update profile." };
  }

  await supabase
    .from("profiles")
    .update({
      ...(input.nickname !== undefined
        ? { nickname: input.nickname.trim() }
        : {}),
      ...(normalizedAvatar !== undefined
        ? { avatar_url: normalizedAvatar }
        : {}),
      favorite_team_id: input.favoriteTeamId ?? null,
    })
    .eq("id", data.user.id);

  return { data: mapSupabaseUser(data.user) };
}

export async function updateUserPlan(input: {
  plan: MembershipPlanId;
  billingCycle: BillingCycle;
}): Promise<ActionResult<AuthUser>> {
  if (!hasSupabaseEnv()) {
    return { error: MISSING_ENV_ERROR };
  }

  const supabase = createSupabaseBrowserClient();
  const nowIso = new Date().toISOString();

  const { data, error } = await supabase.auth.updateUser({
    data: {
      plan: input.plan,
      plan_billing_cycle: input.billingCycle,
    },
  });

  if (error || !data.user) {
    return { error: error?.message ?? "Failed to update membership plan." };
  }

  // Persist to public.profiles as well (silently ignored if migration not yet run)
  await supabase
    .from("profiles")
    .update({
      plan: input.plan,
      plan_billing_cycle: input.billingCycle,
      plan_updated_at: nowIso,
    })
    .eq("id", data.user.id);

  const enriched = await fetchEnrichedAuthUser(data.user);
  return {
    data: {
      ...enriched,
      plan: input.plan,
      billingCycle: input.billingCycle,
    },
  };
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
