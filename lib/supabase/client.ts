import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Anon public client. No cookies, no next/headers: safe for static pages and the browser.
// RLS decides what it can read. Missing keys fall back to "" and return null, so builds never crash.

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const hasSupabaseEnv = supabaseUrl !== "" && supabaseAnonKey !== "";

/** Pass revalidateSeconds on the server to cache reads in the Next data cache (ISR). */
export function createPublicClient(revalidateSeconds?: number): SupabaseClient | null {
  if (!hasSupabaseEnv) return null;

  const cachedFetch: typeof fetch = (input, init) =>
    fetch(input, { ...init, next: { revalidate: revalidateSeconds } });

  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: revalidateSeconds === undefined ? undefined : { fetch: cachedFetch },
  });
}
