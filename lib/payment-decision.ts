// Pure rule (no imports): what a Razorpay payment means for one of our orders. Shared by the verify route
// (payments.fetch) and the webhook (payment entity in the event). Only "captured" money counts as paid:
// "authorized" is held, not taken, and Razorpay may still release it, so the order stays unpaid (HTTP 402).

export type RazorpayPayment = { order_id?: string | null; amount?: number | string; currency?: string; status?: string };
export type PaymentDecision = "captured" | "authorized" | "failed" | "mismatch";

export function decidePayment(payment: RazorpayPayment, razorpayOrderId: string, amountPaise: number): PaymentDecision {
  if (payment.order_id !== razorpayOrderId) return "mismatch";
  if (Number(payment.amount) !== amountPaise || payment.currency !== "INR") return "mismatch";
  if (payment.status === "captured") return "captured";
  if (payment.status === "authorized") return "authorized";
  return "failed";
}
