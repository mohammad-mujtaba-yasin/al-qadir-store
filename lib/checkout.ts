import { z } from "zod";
import { couponCodeSchema } from "@/lib/coupons-code";
import { addressSchema, emailSchema } from "@/lib/validation";

// Backend. Checkout input rules, used by app/api/checkout/** routes (zod stays out of the browser bundle;
// the checkout form uses plain HTML checks with the same patterns, and the server is the one that decides).
// payment_method is a fixed list, so z.enum is fine here (the no-enum rule is for categories).

export const PAYMENT_METHODS = ["prepaid", "cod"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const checkoutSchema = addressSchema.extend({
  email: emailSchema,
  payment_method: z.enum(PAYMENT_METHODS),
  code: z.union([couponCodeSchema, z.literal("")]).optional(),
  items: z.array(z.unknown()).min(1, "Your cart is empty").max(50),
});
export type CheckoutInput = z.infer<typeof checkoutSchema>;

/** Every follow-up call (pay, verify, confirm) proves it started this checkout with the token it was given. */
export const orderRefSchema = z.object({
  order_id: z.string().uuid(),
  token: z.string().regex(/^[a-f0-9]{64}$/),
});

export const razorpayVerifySchema = orderRefSchema.extend({
  razorpay_order_id: z.string().min(1).max(64),
  razorpay_payment_id: z.string().min(1).max(64),
  razorpay_signature: z.string().regex(/^[a-f0-9]{64}$/),
});

/** "AQ-241219-7KQ3MX": date + 6 random letters/numbers (no 0/O/1/I). Unique index catches the rare clash. */
export function newOrderNumber(now = new Date()): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const date = now.toISOString().slice(2, 10).replace(/-/g, "");
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  const tail = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
  return `AQ-${date}-${tail}`;
}

export const orderNumberSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^AQ-\d{6}-[A-Z0-9]{6}$/, "Order numbers look like AQ-241219-7KQ3MX");
