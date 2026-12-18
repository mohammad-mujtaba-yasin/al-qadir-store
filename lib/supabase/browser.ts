import type { SupabaseClient } from "@supabase/supabase-js";

// Browser auth client for the login and signup forms. Anon key only.
// The session is stored in cookies, so middleware and Server Components see the same user.
// Loaded on demand (about 90 kB) so auth pages paint fast; call it on focus to warm it up.
// Null when keys are missing, so the build never crashes.
export async function getBrowserSupabase(): Promise<SupabaseClient | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
  if (!url || !anonKey) return null;
  const { createBrowserClient } = await import("@supabase/ssr");
  return createBrowserClient(url, anonKey);
}
