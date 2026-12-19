import type { NextRequest } from "next/server";
import { fail, firstIssue, forbidden, isAdminRequest, json, revalidateCatalog } from "@/lib/admin-api";
import { listSettingsAdmin, settingsPatchSchema } from "@/lib/admin-settings";
import { createServiceClient } from "@/lib/supabase/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET   /api/admin/settings -> { ok, settings: { key: value } } (fixed list of keys, lib/admin-settings.ts)
// PATCH /api/admin/settings { key: value, ... } -> each value checked by its own rule; unknown keys refused.
// Fees and phone numbers show on every page, so the whole site is revalidated after a save.
export async function GET(request: NextRequest) {
  if (!(await isAdminRequest(request))) return forbidden();
  try {
    return json({ ok: true, settings: await listSettingsAdmin(createServiceClient()) });
  } catch (error) {
    console.error("api/admin/settings GET", error instanceof Error ? error.message : "failed");
    return fail("Could not load settings.", 500);
  }
}

export async function PATCH(request: NextRequest) {
  if (!(await isAdminRequest(request))) return forbidden();
  const input = settingsPatchSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return fail(firstIssue(input.error));

  const rows = Object.entries(input.data).map(([key, value]) => ({ key, value: String(value) }));
  const { error } = await createServiceClient().from("settings").upsert(rows, { onConflict: "key" });
  if (error) {
    console.error("api/admin/settings PATCH", error.message);
    return fail("Could not save settings.", 500);
  }
  revalidateCatalog();
  return json({ ok: true });
}
