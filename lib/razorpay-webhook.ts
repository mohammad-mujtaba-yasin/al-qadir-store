import type { SupabaseClient } from "@supabase/supabase-js";
import { decidePayment, type RazorpayPayment } from "@/lib/payment-decision";

// Backend, used only by app/api/checkout/razorpay/webhook (service client passed in). Applies one Razorpay
// payment event to our order. Safe to run twice: the paid update skips paid orders, confirm_order() is
// idempotent, and the route records the event id so a replay is answered without doing anything.

export type WebhookResult =
  | { status: "paid"; order_no: string }
  | { status: "paid_sold_out"; order_no: string }
  | { status: "failed"; order_no: string }
  | { status: "ignored"; order_no: string | null; reason: string }
  | { status: "mismatch"; order_no: string };

type OrderRow = { id: string; order_number: string; total: number; payment_status: string; confirmed_at: string | null };

export async function applyPaymentEvent(db: SupabaseClient, event: string, payment: RazorpayPayment & { id?: string }) {
  if (!payment.order_id || !payment.id) return { status: "ignored", order_no: null, reason: "no payment or order id" } as WebhookResult;

  const { data, error } = await db
    .from("orders")
    .select("id, order_number, total, payment_status, confirmed_at")
    .eq("razorpay_order_id", payment.order_id)
    .eq("payment_method", "prepaid")
    .maybeSingle();
  if (error) throw new Error(`webhook order lookup: ${error.message}`);
  const order = data as OrderRow | null;
  if (!order) return { status: "ignored", order_no: null, reason: "unknown Razorpay order" } as WebhookResult;

  const decision = decidePayment(payment, payment.order_id, order.total * 100);
  if (decision === "mismatch") return { status: "mismatch", order_no: order.order_number } as WebhookResult;

  if (event === "payment.failed" || decision === "failed") {
    // Money did not move: keep the order unpaid (never touch an order that is already paid).
    await db.from("orders").update({ payment_status: "failed" }).eq("id", order.id).eq("payment_status", "pending");
    return { status: "failed", order_no: order.order_number } as WebhookResult;
  }
  if (decision !== "captured") return { status: "ignored", order_no: order.order_number, reason: "not captured yet" } as WebhookResult;

  const paid = await db
    .from("orders")
    .update({ payment_status: "paid", razorpay_payment_id: payment.id })
    .eq("id", order.id)
    .neq("payment_status", "paid");
  if (paid.error) throw new Error(`webhook mark paid: ${paid.error.message}`);
  if (!order.confirmed_at) {
    const confirmed = await db.rpc("confirm_order", { p_order_id: order.id });
    if (confirmed.error?.message.includes("not enough stock") || confirmed.error?.code === "23514") {
      return { status: "paid_sold_out", order_no: order.order_number } as WebhookResult; // shows as "Paid, needs refund"
    }
    if (confirmed.error) throw new Error(`webhook confirm: ${confirmed.error.message}`);
  }
  return { status: "paid", order_no: order.order_number } as WebhookResult;
}
