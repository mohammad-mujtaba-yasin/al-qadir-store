import { createHmac, timingSafeEqual } from "node:crypto";

// Backend, Node runtime only (app/api/checkout/** routes). Two signatures, both compared with timingSafeEqual:
// 1. checkout token: proves a pay/confirm call comes from the browser that created the order (guests have no
//    login). HMAC of the order id with a server-only secret; never stored, never sent anywhere else.
// 2. Razorpay payment signature: HMAC(razorpay_order_id|razorpay_payment_id, RAZORPAY_KEY_SECRET).

function safeEqualHex(a: string, b: string): boolean {
  const left = Buffer.from(a, "hex");
  const right = Buffer.from(b, "hex");
  return left.length === right.length && left.length > 0 && timingSafeEqual(left, right);
}

function tokenSecret(): string {
  const secret = process.env.CHECKOUT_TOKEN_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret) throw new Error("No secret for checkout tokens");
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

/** Prepaid needs both Razorpay keys on the server; without them checkout offers cash on delivery only. */
export const razorpayEnabled = () => !!process.env.RAZORPAY_KEY_ID && !!process.env.RAZORPAY_KEY_SECRET;
