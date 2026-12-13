import { createBrowserClient } from "@supabase/ssr";
import { assertSupabaseEnv } from "@/config/env";
import type { Database } from "@/types/database";

export function createSupabaseBrowserClient() {
  const { url, key } = assertSupabaseEnv();
  return createBrowserClient<Database>(url, key);
}
