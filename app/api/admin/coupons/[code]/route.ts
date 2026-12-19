import type { NextRequest } from "next/server";
import { dbError, fail, firstIssue, forbidden, isAdminRequest, json } from "@/lib/admin-api";
import { couponPatchSchema } from "@/lib/admin-coupons";
import { couponCodeSchema } from "@/lib/coupons-code";
import { createServiceClient } from "@/lib/supabase/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = { params: Promise<{ code: string }> };

// PATCH  /api/admin/coupons/:code { any field except code } -> on/off, value, limits, dates
// DELETE /api/admin/coupons/:code -> removes it (orders keep the code text in orders.coupon_code)
// Coupons do not appear on any cached page, so there is nothing to revalidate.
export async function PATCH(request: NextRequest, { params }: Context) {
  if (!(await isAdminRequest(request))) return forbidden();
  const code = couponCodeSchema.safeParse(decodeURIComponent((await params).code));
  const input = couponPatchSchema.safeParse(await request.json().catch(() => null));
  if (!code.success) return fail("Unknown coupon", 404);
  if (!input.success) return fail(firstIssue(input.error));
  if (Object.keys(input.data).length === 0) return fail("Nothing to change");

  const { data, error } = await createServiceClient().from("coupons").update(input.data).eq("code", code.data).select("code");
  if (error) return dbError("api/admin/coupons PATCH", error);
  if (!data?.length) return fail("Unknown coupon", 404);
  return json({ ok: true });
}

export async function DELETE(request: NextRequest, { params }: Context) {
  if (!(await isAdminRequest(request))) return forbidden();
  const code = couponCodeSchema.safeParse(decodeURIComponent((await params).code));
  if (!code.success) return fail("Unknown coupon", 404);

  const { data, error } = await createServiceClient().from("coupons").delete().eq("code", code.data).select("code");
  if (error) return dbError("api/admin/coupons DELETE", error, "This coupon is still linked. Switch it off instead.");
  if (!data?.length) return fail("Unknown coupon", 404);
  return json({ ok: true });
}
