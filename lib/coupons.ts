import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { couponCodeSchema } from "@/lib/coupons-code";
import { couponRowSchema } from "@/lib/types-db-orders";
import type { CouponResult } from "@/lib/types";

// Backend. Coupon rules. The coupons table is service-role only (anon cannot read it), so the lookup runs
// in app/api/** routes with the service client passed in. The discount is always worked out from the
// server-priced subtotal, never from a number the browser sends.

export { couponCodeSchema };

type Coupon = z.infer<typeof couponRowSchema>;

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/** Discount and message for a coupon row (or null when the code does not exist) against a subtotal. */
export function evaluateCoupon(code: string, coupon: Coupon | null, subtotal: number, now = new Date()): CouponResult {
  const fail = (message: string): CouponResult => ({ code, ok: false, discount: 0, message });
  if (!coupon) return fail("That code is not valid.");
  if (!coupon.is_active) return fail("This code is not active right now.");
  if (coupon.starts_at && new Date(coupon.starts_at) > now) return fail("This code is not active yet.");
  if (coupon.ends_at && new Date(coupon.ends_at) <= now) return fail("This code has expired.");
  if (coupon.usage_limit && coupon.used_count >= coupon.usage_limit) return fail("This code has been fully used.");
  if (subtotal < coupon.min_order) return fail(`Add ${inr(coupon.min_order - subtotal)} more to use ${code}.`);

  const raw =
    coupon.discount_type === "percent" ? Math.floor((subtotal * coupon.discount_value) / 100) : coupon.discount_value;
  const discount = Math.min(raw, coupon.max_discount ?? raw, subtotal);
  const label = coupon.discount_type === "percent" ? `${coupon.discount_value}% off` : `${inr(coupon.discount_value)} off`;
  return { code, ok: true, discount, message: `${code} applied: ${label}.` };
}

/** Looks the code up with the service client and evaluates it. Unknown or bad codes never throw. */
export async function checkCoupon(db: SupabaseClient, rawCode: string, subtotal: number): Promise<CouponResult> {
  const parsed = couponCodeSchema.safeParse(rawCode);
  if (!parsed.success) return { code: rawCode.trim().toUpperCase(), ok: false, discount: 0, message: "That code is not valid." };
  const { data, error } = await db.from("coupons").select("*").eq("code", parsed.data).maybeSingle();
  if (error) {
    console.error("checkCoupon", error.message);
    return { code: parsed.data, ok: false, discount: 0, message: "Could not check the code. Please try again." };
  }
  const row = couponRowSchema.safeParse(data);
  return evaluateCoupon(parsed.data, row.success ? row.data : null, subtotal);
}
