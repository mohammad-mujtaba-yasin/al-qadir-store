import { NextResponse, type NextRequest } from "next/server";
import { getSession } from "@/lib/auth";
import { findOrCreateUser } from "@/lib/auto-account";
import { quoteCart } from "@/lib/cart-pricing";
import { checkoutSchema } from "@/lib/checkout";
import { createDraftOrder } from "@/lib/order-create";
import { checkoutToken, razorpayEnabled } from "@/lib/order-secrets";
import { allow, clientIp } from "@/lib/rate-limit";
import { createServiceClient } from "@/lib/supabase/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const fail = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });

// POST /api/checkout/create { name, phone, email, address_line1, address_line2?, city, state, pincode,
//   payment_method: "prepaid" | "cod", code?, items: [{ id, qty }] } -> { ok, order_id, order_number, token, total }
// Validates with zod, re-prices everything from the DB (quoteCart), checks the coupon on the server, links the
// order to the signed-in user or the account that owns the email (created if needed), and saves an
// UNCONFIRMED order. Next step: POST /api/checkout/cod/confirm, or Razorpay order + verify.
export async function POST(request: NextRequest) {
  if (!(await allow(createServiceClient(), `checkout:${clientIp(request)}`, 10))) return fail("Too many tries. Wait a minute and try again.", 429);
  const input = checkoutSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) {
    const issue = input.error.issues[0];
    return fail(issue ? `${String(issue.path[0] ?? "form")}: ${issue.message}` : "Check the form");
  }
  if (input.data.payment_method === "prepaid" && !razorpayEnabled()) {
    return fail("Online payment is not available right now. Please choose cash on delivery.");
  }

  try {
    const db = createServiceClient();
    const quote = await quoteCart(input.data, db);
    if (quote.lines.length === 0) return fail("Your cart items are no longer available.", 409);
    if (quote.removed.length > 0) return fail("Some items changed or sold out. Please review your cart.", 409);
    if (input.data.code && !quote.coupon?.ok) return fail(quote.coupon?.message ?? "That code is not valid.", 409);

    const session = await getSession();
    const userId = session?.user.id ?? (await findOrCreateUser(db, input.data));
    const order = await createDraftOrder(db, input.data, quote, userId);

    return NextResponse.json({
      ok: true,
      order_id: order.id,
      order_number: order.order_number,
      token: checkoutToken(order.id),
      total: order.total,
      payment_method: input.data.payment_method,
    });
  } catch (error) {
    console.error("api/checkout/create", error instanceof Error ? error.message : error);
    return fail("Could not place the order. Please try again.", 500);
  }
}
