import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { quoteCart } from "@/lib/cart-pricing";
import { couponCodeSchema } from "@/lib/coupons";
import { allow, clientIp } from "@/lib/rate-limit";
import { createServiceClient } from "@/lib/supabase/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const bodySchema = z.object({ code: couponCodeSchema, items: z.array(z.unknown()).max(50).default([]) });

// POST /api/coupons/validate { code, items: [{ id, qty }] } -> { ok, coupon, quote }
// The discount is worked out from the server-priced cart, never from a subtotal the browser sends.
// `ok` is about the request; `coupon.ok` says whether the code applies (with a plain message either way).
// At most 20 checks a minute per visitor (429 after), so codes cannot be guessed in bulk.
export async function POST(request: NextRequest) {
  if (!(await allow(createServiceClient(), `coupon:${clientIp(request)}`, 20))) {
    return NextResponse.json({ ok: false, error: "Too many tries. Wait a minute and try again." }, { status: 429 });
  }
  const body = bodySchema.safeParse(await request.json().catch(() => null));
  if (!body.success) {
    return NextResponse.json({ ok: false, error: body.error.issues[0]?.message ?? "Enter a code" }, { status: 400 });
  }
  try {
    const quote = await quoteCart(body.data, createServiceClient());
    const coupon = quote.coupon ?? {
      code: body.data.code,
      ok: false,
      discount: 0,
      message: "Add a product to your cart first.",
    };
    return NextResponse.json({ ok: true, coupon, quote });
  } catch (error) {
    console.error("api/coupons/validate", error);
    return NextResponse.json({ ok: false, error: "Could not check the code. Please try again." }, { status: 500 });
  }
}
