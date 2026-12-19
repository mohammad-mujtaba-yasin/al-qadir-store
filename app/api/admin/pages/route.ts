import type { NextRequest } from "next/server";
import { fail, forbidden, isAdminRequest, json } from "@/lib/admin-api";
import { listPagesAdmin } from "@/lib/admin-settings";
import { createServiceClient } from "@/lib/supabase/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET /api/admin/pages -> { ok, pages[] } every CMS page (hidden too) with its sections.
export async function GET(request: NextRequest) {
  if (!(await isAdminRequest(request))) return forbidden();
  try {
    return json({ ok: true, pages: await listPagesAdmin(createServiceClient()) });
  } catch (error) {
    console.error("api/admin/pages GET", error instanceof Error ? error.message : "failed");
    return fail("Could not load pages.", 500);
  }
}
