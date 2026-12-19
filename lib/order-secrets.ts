import { createHmac, timingSafeEqual } from "node:crypto";

// Backend, Node runtime only (app/api/checkout/** routes). Three signatures, all compared with timingSafeEqual:
// 1. checkout token: proves a pay/confirm call comes from the browser that created the order (guests have no
//    login). HMAC of the order id with CHECKOUT_TOKEN_SECRET (required, 32+ chars, no fallback).
// 2. Razorpay payment signature: HMAC(razorpay_order_id|razorpay_payment_id, RAZORPAY_KEY_SECRET).
// 3. Razorpay webhook signature: HMAC(raw request body, RAZORPAY_WEBHOOK_SECRET). Missing secret = fail closed.
// Secret values are never logged.

function safeEqualHex(a: string, b: string): boolean {
  if (!/^[a-f0-9]+$/i.test(a) || !/^[a-f0-9]+$/i.test(b)) return false;
  const left = Buffer.from(a, "hex");
  const right = Buffer.from(b, "hex");
  return left.length === right.length && left.length > 0 && timingSafeEqual(left, right);
}

/** CHECKOUT_TOKEN_SECRET must be set (32+ random chars, Vercel env too). Without it checkout refuses to start. */
function tokenSecret(): string {
  const secret = process.env.CHECKOUT_TOKEN_SECRET ?? "";
  if (secret.length < 32) throw new Error("CHECKOUT_TOKEN_SECRET is missing or shorter than 32 characters");
  return secret;
}

export const checkoutToken = (orderId: string) =>
  createHmac("sha256", tokenSecret()).update(`checkout:${orderId}`).digest("hex");

export const validCheckoutToken = (orderId: string, token: string) => safeEqualHex(checkoutToken(orderId), token);

/** Razorpay's documented check for Checkout payments. False when the secret is missing. */
export function validRazorpaySignature(razorpayOrderId: string, paymentId: string, signature: string): boolean {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) return false;
  const expected = createHmac("sha256", secret).update(`${razorpayOrderId}|${paymentId}`).digest("hex");
  return safeEqualHex(expected, signature);
}

/** Razorpay webhook (X-Razorpay-Signature) over the exact raw body. False when the secret is missing or short. */
export function validWebhookSignature(rawBody: string, signature: string | null): boolean {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET ?? "";
  if (secret.length < 8 || !signature) return false;
  const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
  return safeEqualHex(expected, signature);
}

/** Prepaid needs both Razorpay keys on the server; without them checkout offers cash on delivery only. */
export const razorpayEnabled = () =>
  (process.env.RAZORPAY_KEY_ID ?? "").length > 0 && (process.env.RAZORPAY_KEY_SECRET ?? "").length > 0;
