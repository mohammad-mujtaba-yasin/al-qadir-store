import type { SupabaseClient, User } from "@supabase/supabase-js";
import { redirect, unstable_rethrow } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase/server";

// Session helpers for Server Components, Server Actions and route handlers (Node runtime only).
// Cookie client with the anon key, so RLS (auth.uid()) applies. Never the service key here.

export type Session = { supabase: SupabaseClient; user: User };

/** Signed-in user plus their RLS client, or null. getUser() verifies the token with Supabase Auth. */
export async function getSession(): Promise<Session | null> {
  try {
    const supabase = await createServerSupabase();
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) return null;
    return { supabase, user: data.user };
  } catch (error) {
    unstable_rethrow(error); // let Next's own signals (dynamic rendering, redirects) through
    return null;
  }
}

export async function getSessionUser(): Promise<User | null> {
  return (await getSession())?.user ?? null;
}

/** For private pages: signed-out visitors go to /login and come back to `next` afterwards. */
export async function requireUser(next = "/account"): Promise<Session> {
  const session = await getSession();
  if (!session) redirect(`/login?next=${encodeURIComponent(next)}`);
  return session;
}
