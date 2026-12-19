import type { NextRequest } from "next/server";
import { dbError, fail, firstIssue, forbidden, isAdminRequest, json } from "@/lib/admin-api";
import { couponInputSchema, listCouponsAdmin } from "@/lib/admin-coupons";
import { createServiceClient } from "@/lib/supabase/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET  /api/admin/coupons -> { ok, coupons[] } newest first
// POST /api/admin/coupons { code, discount_type, discount_value, min_order, max_discount?, usage_limit?,
//      is_active, starts_at?, ends_at? } -> { ok, code }. Codes are stored upper-case and never renamed.
export async function GET(request: NextRequest) {
  if (!(await isAdminRequest(request))) return forbidden();
  try {
    return json({ ok: true, coupons: await listCouponsAdmin(createServiceClient()) });
  } catch (error) {
    console.error("api/admin/coupons GET", error);
    return fail("Could not load coupons.", 500);
  }
}

export async function POST(request: NextRequest) {
  if (!(await isAdminRequest(request))) return forbidden();
  const input = couponInputSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return fail(firstIssue(input.error));

  const { error } = await createServiceClient().from("coupons").insert(input.data);
  if (error) {
    if (error.code === "23505") return fail("That code already exists.", 409);
    return dbError("api/admin/coupons POST", error);
  }
  return json({ ok: true, code: input.data.code }, 201);
}
