import { NextResponse, type NextRequest } from "next/server";
import { orderRefSchema } from "@/lib/checkout";
import { loadOrder } from "@/lib/order-create";
import { razorpayEnabled, validCheckoutToken } from "@/lib/order-secrets";
import { razorpay, razorpayKeyId, toPaise } from "@/lib/razorpay";
import { createServiceClient } from "@/lib/supabase/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const fail = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });

// POST /api/checkout/razorpay/order { order_id, token } -> { ok, key, razorpay_order_id, amount, currency, prefill }
// Creates (or reuses) the Razorpay order for an unpaid prepaid order. The amount is the DB total in paise;
// nothing the browser sends can change it. Only the public key id goes back to the browser.
export async function POST(request: NextRequest) {
  if (!razorpayEnabled()) return fail("Online payment is not available right now.", 503);
  const body = orderRefSchema.safeParse(await request.json().catch(() => null));
  if (!body.success || !validCheckoutToken(body.data.order_id, body.data.token)) return fail("Unknown order", 404);

  try {
    const db = createServiceClient();
    const order = await loadOrder(db, body.data.order_id);
    if (!order) return fail("Unknown order", 404);
    if (order.payment_method !== "prepaid") return fail("This order is cash on delivery.");
    if (order.payment_status === "paid") return fail("This order is already paid.", 409);

    const amount = toPaise(order.total);
    let razorpayOrderId = order.razorpay_order_id;
    if (!razorpayOrderId) {
      const created = await razorpay().orders.create({
        amount,
        currency: "INR",
        receipt: order.order_number,
        payment_capture: true, // capture at once, so a paid order is "captured", never just "authorized"
        notes: { order_number: order.order_number },
      });
      razorpayOrderId = created.id;
      const saved = await db.from("orders").update({ razorpay_order_id: razorpayOrderId }).eq("id", order.id);
      if (saved.error) throw new Error(saved.error.message);
    }

    return NextResponse.json({
      ok: true,
      key: razorpayKeyId(),
      razorpay_order_id: razorpayOrderId,
      amount,
      currency: "INR",
      order_number: order.order_number,
      prefill: { name: order.name, email: order.email, contact: order.phone },
    });
  } catch (error) {
    console.error("api/checkout/razorpay/order", error instanceof Error ? error.message : "failed");
    return fail("Could not start the payment. Please try again.", 502);
  }
}
