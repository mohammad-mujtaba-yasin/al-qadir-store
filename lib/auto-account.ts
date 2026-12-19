import type { SupabaseClient } from "@supabase/supabase-js";

// Backend. "Checkout auto-account via email" (CLAUDE.md): a guest order is linked to the account that owns the
// email, creating that account when there is none. Service client passed in from app/api/checkout/create only.
// The owner is looked up in auth.users (find_user_by_email, docs/migration-day9b.sql), never in
// profiles.email, which customers could once edit. The new account has no password and is not confirmed:
// the customer signs in later with the email code (/login), which proves they own the inbox. No email is
// sent from here. The profile row comes from the handle_new_user trigger (name + phone from metadata).

async function lookup(db: SupabaseClient, email: string): Promise<string | null> {
  const { data, error } = await db.rpc("find_user_by_email", { p_email: email });
  if (error) console.error("findOrCreateUser lookup", error.message);
  return typeof data === "string" ? data : null;
}

export async function findOrCreateUser(
  db: SupabaseClient,
  { email, name, phone }: { email: string; name: string; phone: string },
): Promise<string | null> {
  const address = email.trim().toLowerCase();
  const existing = await lookup(db, address);
  if (existing) return existing;

  const created = await db.auth.admin.createUser({
    email: address,
    email_confirm: false,
    user_metadata: { name, phone },
  });
  if (created.data.user) return created.data.user.id;

  // Lost a race with a parallel checkout for the same email: look it up again.
  const again = await lookup(db, address);
  if (again) return again;
  console.error("findOrCreateUser create", created.error?.message);
  return null; // the order is still placed, just not linked to an account
}
