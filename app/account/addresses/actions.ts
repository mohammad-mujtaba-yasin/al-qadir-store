"use server";

import { revalidatePath } from "next/cache";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { SIGNED_OUT_MESSAGE, done, fail, fieldErrors, formValues, type FormState } from "@/lib/form-state";
import { addressSchema } from "@/lib/validation";

// Address book Server Actions. Cookie client only: RLS (auth.uid() = user_id) guards every row,
// and every query also filters by user_id.

const idSchema = z.string().uuid();

async function clearDefault(supabase: SupabaseClient, userId: string) {
  await supabase.from("addresses").update({ is_default: false }).eq("user_id", userId).eq("is_default", true);
}

/** Add (no id) or edit (with id). The first address always becomes the default. */
export async function saveAddress(_prev: FormState, formData: FormData): Promise<FormState> {
  const session = await getSession();
  if (!session) return fail(SIGNED_OUT_MESSAGE);

  const values = formValues(formData);
  const parsed = addressSchema.safeParse(values);
  if (!parsed.success) return fail("Please check the highlighted fields.", fieldErrors(parsed.error), values);

  const { supabase, user } = session;
  const id = idSchema.safeParse(formData.get("id"));
  const { data: existing } = await supabase.from("addresses").select("id").eq("user_id", user.id).limit(1);
  const makeDefault = formData.get("is_default") === "on" || !existing?.length;
  if (makeDefault) await clearDefault(supabase, user.id);

  const row = makeDefault ? { ...parsed.data, is_default: true } : parsed.data;
  const { error } = id.success
    ? await supabase.from("addresses").update(row).eq("id", id.data).eq("user_id", user.id)
    : await supabase.from("addresses").insert({ ...row, user_id: user.id });
  if (error) {
    console.error("saveAddress", error.message);
    const message = error.code === "23503" ? "Please save your profile first." : "Could not save the address.";
    return fail(message, {}, values);
  }

  revalidatePath("/account");
  return done(id.success ? "Address updated." : "Address saved.");
}

export async function deleteAddress(formData: FormData): Promise<void> {
  const session = await getSession();
  const id = idSchema.safeParse(formData.get("id"));
  if (!session || !id.success) return;

  const { error } = await session.supabase
    .from("addresses")
    .delete()
    .eq("id", id.data)
    .eq("user_id", session.user.id);
  if (error) console.error("deleteAddress", error.message);
  revalidatePath("/account");
}

export async function setDefaultAddress(formData: FormData): Promise<void> {
  const session = await getSession();
  const id = idSchema.safeParse(formData.get("id"));
  if (!session || !id.success) return;

  const { supabase, user } = session;
  await clearDefault(supabase, user.id);
  const { error } = await supabase
    .from("addresses")
    .update({ is_default: true })
    .eq("id", id.data)
    .eq("user_id", user.id);
  if (error) console.error("setDefaultAddress", error.message);
  revalidatePath("/account");
}
