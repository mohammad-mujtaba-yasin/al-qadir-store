import type { NextRequest } from "next/server";
import { fail, forbidden, isAdminRequest, json } from "@/lib/admin-api";
import { listSectionsAdmin } from "@/lib/admin-homepage";
import { createServiceClient } from "@/lib/supabase/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET /api/admin/homepage -> { ok, sections[] } every homepage section (hidden too) in sort_order
export async function GET(request: NextRequest) {
  if (!(await isAdminRequest(request))) return forbidden();
  try {
    return json({ ok: true, sections: await listSectionsAdmin(createServiceClient()) });
  } catch (error) {
    console.error("api/admin/homepage GET", error);
    return fail("Could not load homepage sections.", 500);
  }
}
