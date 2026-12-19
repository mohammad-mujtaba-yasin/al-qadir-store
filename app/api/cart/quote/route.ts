import { NextResponse, type NextRequest } from "next/server";
import { quoteCart } from "@/lib/cart-pricing";
import { allow, clientIp } from "@/lib/rate-limit";
import { createServiceClient } from "@/lib/supabase/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// POST /api/cart/quote { items: [{ id, qty }], code? } -> { ok, quote }
// Public and read-only: prices the cart from the database (any price the browser sends is ignored), drops
// hidden or sold-out products, adds shipping from settings and an optional coupon. The service client is
// used only to read the coupons table, which the public cannot read.
export async function POST(request: NextRequest) {
  // The cart can carry a coupon code too, so it shares a (looser) per-visitor limit.
  if (!(await allow(createServiceClient(), `quote:${clientIp(request)}`, 60))) {
    return NextResponse.json({ ok: false, error: "Too many requests. Wait a minute and try again." }, { status: 429 });
  }
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ ok: false, error: "Send { items }" }, { status: 400 });
  try {
    const quote = await quoteCart(body, createServiceClient());
    return NextResponse.json({ ok: true, quote });
  } catch (error) {
    console.error("api/cart/quote", error);
    return NextResponse.json({ ok: false, error: "Could not price the cart. Please try again." }, { status: 500 });
  }
}
