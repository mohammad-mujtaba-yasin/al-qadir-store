import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { orderNumberSchema } from "@/lib/checkout";
import { ORDER_COLUMNS, toOrderViews } from "@/lib/orders";
import { allow, clientIp } from "@/lib/rate-limit";
import { createServiceClient } from "@/lib/supabase/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const bodySchema = z.object({
  order_number: orderNumberSchema,
  contact: z.string().trim().min(5).max(120),
});

const digits = (value: string) => value.replace(/\D/g, "").slice(-10);

// POST /api/orders/track { order_number, contact: phone or email } -> { ok, order } (no address)
// Public order tracking for guests. The order number alone is not enough: the phone or email on the order
// must match too. Wrong pairs get the same "not found" as a missing order. 10 tries a minute per visitor.
export async function POST(request: NextRequest) {
  if (!(await allow(createServiceClient(), `track:${clientIp(request)}`, 10))) {
    return NextResponse.json({ ok: false, error: "Too many tries. Wait a minute and try again." }, { status: 429 });
  }
  const body = bodySchema.safeParse(await request.json().catch(() => null));
  const notFound = NextResponse.json(
    { ok: false, error: "No order matches that order number and phone or email." },
    { status: 404 },
  );
  if (!body.success) return notFound;

  const { data, error } = await createServiceClient()
    .from("orders")
    .select(ORDER_COLUMNS)
    .eq("order_number", body.data.order_number)
    .not("confirmed_at", "is", null)
    .maybeSingle();
  if (error) {
    console.error("api/orders/track", error.message);
    return NextResponse.json({ ok: false, error: "Could not look up the order." }, { status: 500 });
  }
  const order = data as unknown as { phone: string; email: string } | null;
  const contact = body.data.contact.toLowerCase();
  const matches =
    !!order && (order.email.toLowerCase() === contact || (digits(contact).length === 10 && digits(contact) === order.phone));
  if (!matches) return notFound;

  const [view] = toOrderViews([data], false);
  return NextResponse.json({ ok: true, order: view });
}
