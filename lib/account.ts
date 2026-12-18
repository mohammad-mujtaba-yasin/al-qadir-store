import { z } from "zod";
import type { Session } from "@/lib/auth";
import { addressRowSchema, profileRowSchema, type AddressRow, type ProfileRow } from "@/lib/types-db-orders";

// Account page data, read with the user's own cookie client: RLS returns only their rows.

export type AccountData = { profile: ProfileRow | null; addresses: AddressRow[] };

export async function getAccountData({ supabase, user }: Session): Promise<AccountData> {
  const [profile, addresses] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase
      .from("addresses")
      .select("*")
      .eq("user_id", user.id)
      .order("is_default", { ascending: false })
      .order("created_at"),
  ]);
  if (profile.error) console.error("account profile", profile.error.message);
  if (addresses.error) console.error("account addresses", addresses.error.message);

  const parsedProfile = profileRowSchema.safeParse(profile.data);
  const parsedAddresses = z.array(addressRowSchema).safeParse(addresses.data ?? []);
  return {
    profile: parsedProfile.success ? parsedProfile.data : null,
    addresses: parsedAddresses.success ? parsedAddresses.data : [],
  };
}
