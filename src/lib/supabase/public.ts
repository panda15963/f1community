import { createClient } from "@supabase/supabase-js";
import { env, hasSupabaseEnv } from "@/config/env";
import type { Database } from "@/types/database";

/**
 * Cookie-free public Supabase client for read-only catalog queries (teams, drivers,
 * circuits, races, public posts). Safe inside Next.js 16 cached Server Components.
 * Returns null when Supabase environment variables are not yet configured.
 */
export function createSupabasePublicClient() {
  if (!hasSupabaseEnv()) {
    return null;
  }

  return createClient<Database>(env.supabaseUrl, env.supabasePublishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
