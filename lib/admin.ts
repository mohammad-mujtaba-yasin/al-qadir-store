import { unstable_rethrow } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase/server";

// Admin check for app/admin/layout and every admin API route (respond 403 when false).
// Admin = verified email in ADMIN_EMAILS (bootstrap) or a row in the admins table.
// Uses the signed-in user's cookie client, never the service key: RLS lets a user read only their own admins row.

function envAdminEmails(): string[] {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

/** The signed-in admin's email, or null when signed out, unverified or not an admin. */
export async function getAdminEmail(): Promise<string | null> {
  try {
    const supabase = await createServerSupabase();
    const { data } = await supabase.auth.getUser();
    const email = data.user?.email?.toLowerCase();
    if (!email || !data.user?.email_confirmed_at) return null;
    if (envAdminEmails().includes(email)) return email;

    const { data: row } = await supabase.from("admins").select("email").eq("email", email).maybeSingle();
    return row ? email : null;
  } catch (error) {
    unstable_rethrow(error); // let Next's own signals (dynamic rendering, redirects) through
    console.error("getAdminEmail", error);
    return null;
  }
}

export async function isAdmin(): Promise<boolean> {
  return (await getAdminEmail()) !== null;
}

/** Full customer phone numbers only for the ADMIN_EMAILS owners; other admins see the last 4 digits. */
export function hasFullPhoneAccess(email: string): boolean {
  return envAdminEmails().includes(email.toLowerCase());
}
