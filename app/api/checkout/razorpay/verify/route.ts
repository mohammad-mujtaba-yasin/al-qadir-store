import { NextResponse, type NextRequest } from "next/server";
import { razorpayVerifySchema } from "@/lib/checkout";
import { loadOrder } from "@/lib/order-create";
import { validCheckoutToken, validRazorpaySignature } from "@/lib/order-secrets";
import { checkPayment, toPaise } from "@/lib/razorpay";
import { createServiceClient } from "@/lib/supabase/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const fail = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });

// POST /api/checkout/razorpay/verify { order_id, token, razorpay_order_id, razorpay_payment_id, razorpay_signature }
// -> { ok, order_number }. Three checks before an order counts as paid:
// 1. the Razorpay order id is the one saved on this order, 2. the signature matches (HMAC with the secret,
// compared with timingSafeEqual), 3. Razorpay reports this payment CAPTURED for exactly the DB total
// (authorized only = 402, order stays unpaid; the webhook marks it paid once Razorpay captures it).
// Then: payment_status paid + confirm_order() (stock + coupon). Any mismatch is a 400 and nothing changes.
export async function POST(request: NextRequest) {
  const body = razorpayVerifySchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return fail("Payment details are missing.");
  const { order_id, token, razorpay_order_id, razorpay_payment_id, razorpay_signature } = body.data;
  if (!validCheckoutToken(order_id, token)) return fail("Unknown order", 404);

  try {
    const db = createServiceClient();
    const order = await loadOrder(db, order_id);
    if (!order || order.payment_method !== "prepaid") return fail("Unknown order", 404);
    if (order.payment_status === "paid") {
      // Paid earlier but confirm_order() did not finish (e.g. a crash in between): finish it now.
      if (!order.confirmed_at) {
        const { error } = await db.rpc("confirm_order", { p_order_id: order.id });
        if (error) throw new Error(error.message);
      }
      return NextResponse.json({ ok: true, order_number: order.order_number });
    }

    if (!order.razorpay_order_id || order.razorpay_order_id !== razorpay_order_id) return fail("Payment does not match this order.");
    if (!validRazorpaySignature(razorpay_order_id, razorpay_payment_id, razorpay_signature)) return fail("Payment could not be verified.");
    const decision = await checkPayment(razorpay_payment_id, razorpay_order_id, toPaise(order.total));
    if (decision === "authorized") return fail("Payment is authorised but not captured yet. The order stays unpaid.", 402);
    if (decision !== "captured") return fail("Payment amount does not match the order.");

    const paid = await db
      .from("orders")
      .update({ payment_status: "paid", razorpay_payment_id })
      .eq("id", order.id)
      .neq("payment_status", "paid");
    if (paid.error) throw new Error(paid.error.message);
    const confirmed = await db.rpc("confirm_order", { p_order_id: order.id });
    if (confirmed.error?.message.includes("not enough stock") || confirmed.error?.code === "23514") {
      // Paid, but the last unit went to another order a moment earlier: kept as paid + unconfirmed for a refund.
      return fail("Payment received, but an item just sold out. We will refund you in full within 5-7 days.", 409);
    }
    if (confirmed.error) throw new Error(confirmed.error.message);

    return NextResponse.json({ ok: true, order_number: order.order_number });
  } catch (error) {
    console.error("api/checkout/razorpay/verify", error instanceof Error ? error.message : "failed");
    return fail("Could not confirm the payment. If money left your account, call us with your order number.", 500);
  }
}
