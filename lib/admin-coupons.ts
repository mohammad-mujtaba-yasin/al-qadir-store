import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { couponCodeSchema } from "@/lib/coupons-code";
import { couponRowSchema } from "@/lib/types-db-orders";

// Admin coupons: input rules (shared by the form and the API) and the service-role list query.
// The coupons table is service-role only; only app/api/admin/coupons/** calls these after the 403 check.

/** "" or a date/time from <input type="datetime-local"> -> ISO string or null. */
const when = z
  .union([z.string().datetime({ offset: true }), z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/), z.literal(""), z.null()])
  .optional()
  .transform((value) => (value ? new Date(value).toISOString() : value === undefined ? undefined : null));

const optionalLimit = z
  .union([z.coerce.number().int().positive().max(1_000_000), z.literal(""), z.null()])
  .optional()
  .transform((value) => (value === "" ? null : value));

const couponFields = z.object({
  code: couponCodeSchema,
  discount_type: z.enum(["percent", "flat"]),
  discount_value: z.coerce.number().int().min(1, "Enter the discount"),
  min_order: z.coerce.number().int().min(0).max(100000),
  max_discount: optionalLimit,
  usage_limit: optionalLimit,
  is_active: z.boolean(),
  starts_at: when,
  ends_at: when,
});

type Shape = Partial<z.infer<typeof couponFields>>;
const rules = (d: Shape, ctx: z.RefinementCtx) => {
  if (d.discount_type === "percent" && (d.discount_value ?? 0) > 100) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["discount_value"], message: "A percent discount is 100 or less" });
  }
  if (d.starts_at && d.ends_at && new Date(d.ends_at) <= new Date(d.starts_at)) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["ends_at"], message: "End must be after start" });
  }
};

export const couponInputSchema = couponFields.superRefine(rules);
/** Edits never rename a code (orders keep the text of the code they used). */
export const couponPatchSchema = couponFields.omit({ code: true }).partial().superRefine(rules);

export type AdminCoupon = z.infer<typeof couponRowSchema>;

export async function listCouponsAdmin(db: SupabaseClient): Promise<AdminCoupon[]> {
  const { data, error } = await db.from("coupons").select("*").order("created_at", { ascending: false });
  if (error) throw new Error(`listCouponsAdmin: ${error.message}`);
  return z.array(couponRowSchema).parse(data ?? []);
}
