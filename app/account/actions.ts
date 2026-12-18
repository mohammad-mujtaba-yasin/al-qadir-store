"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth";
import { SIGNED_OUT_MESSAGE, done, fail, fieldErrors, formValues, type FormState } from "@/lib/form-state";
import { profileSchema } from "@/lib/validation";

// Profile Server Action. Cookie client only: RLS allows a user to write only the row where auth.uid() = id.
export async function updateProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const session = await getSession();
  if (!session) return fail(SIGNED_OUT_MESSAGE);

  const values = formValues(formData);
  const parsed = profileSchema.safeParse(values);
  if (!parsed.success) return fail("Please check the highlighted fields.", fieldErrors(parsed.error), values);

  const { supabase, user } = session;
  const { error } = await supabase
    .from("profiles")
    .upsert({ id: user.id, email: user.email?.toLowerCase() ?? null, ...parsed.data }, { onConflict: "id" });
  if (error) {
    console.error("updateProfile", error.message);
    return fail("Could not save your profile. Please try again.", {}, values);
  }

  revalidatePath("/account");
  return done("Profile saved.");
}
