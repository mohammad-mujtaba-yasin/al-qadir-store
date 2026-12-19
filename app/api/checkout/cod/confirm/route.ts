import { NextResponse, type NextRequest } from "next/server";
import { orderRefSchema } from "@/lib/checkout";
import { loadOrder } from "@/lib/order-create";
import { validCheckoutToken } from "@/lib/order-secrets";
import { createServiceClient } from "@/lib/supabase/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const fail = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });

// POST /api/checkout/cod/confirm { order_id, token } -> { ok, order_number }
// Places a cash-on-delivery order: confirm_order() marks it confirmed, takes stock and counts the coupon,
// in one DB transaction. payment_status stays "pending" until the courier collects. Safe to call twice.
export async function POST(request: NextRequest) {
  const body = orderRefSchema.safeParse(await request.json().catch(() => null));
  if (!body.success || !validCheckoutToken(body.data.order_id, body.data.token)) return fail("Unknown order", 404);

  try {
    const db = createServiceClient();
    const order = await loadOrder(db, body.data.order_id);
    if (!order) return fail("Unknown order", 404);
    if (order.payment_method !== "cod") return fail("This order is paid online.");

    if (!order.confirmed_at) {
      const { error } = await db.rpc("confirm_order", { p_order_id: order.id });
      // confirm_order refuses to oversell (docs/migration-day11.sql): the last unit went to someone else.
      if (error?.message.includes("not enough stock") || error?.code === "23514") {
        return fail("Sorry, an item just sold out. Please review your cart.", 409);
      }
      if (error) throw new Error(error.message);
    }
    return NextResponse.json({ ok: true, order_number: order.order_number });
  } catch (error) {
    console.error("api/checkout/cod/confirm", error instanceof Error ? error.message : error);
    return fail("Could not confirm the order. Please try again.", 500);
  }
}
