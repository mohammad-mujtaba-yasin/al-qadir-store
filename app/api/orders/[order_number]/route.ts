import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { orderNumberSchema } from "@/lib/checkout";
import { ORDER_COLUMNS, toOrderViews } from "@/lib/orders";
import { createServiceClient } from "@/lib/supabase/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = { params: Promise<{ order_number: string }> };

// GET /api/orders/:order_number -> { ok, order } for its owner only.
// 401 signed out, 404 no such confirmed order, 403 when it belongs to someone else (checked with the
// service client so the answer is exact; the order itself is only returned to its owner).
export async function GET(_request: Request, { params }: Context) {
  const session = await getSession();
  if (!session) return NextResponse.json({ ok: false, error: "Please sign in." }, { status: 401 });
  const orderNumber = orderNumberSchema.safeParse(decodeURIComponent((await params).order_number));
  if (!orderNumber.success) return NextResponse.json({ ok: false, error: "Unknown order" }, { status: 404 });

  const { data, error } = await createServiceClient()
    .from("orders")
    .select(ORDER_COLUMNS)
    .eq("order_number", orderNumber.data)
    .not("confirmed_at", "is", null)
    .maybeSingle();
  if (error) {
    console.error("api/orders/[order_number]", error.message);
    return NextResponse.json({ ok: false, error: "Could not load the order." }, { status: 500 });
  }
  if (!data) return NextResponse.json({ ok: false, error: "Unknown order" }, { status: 404 });
  if ((data as unknown as { user_id: string | null }).user_id !== session.user.id) {
    return NextResponse.json({ ok: false, error: "This order belongs to another account." }, { status: 403 });
  }
  const [order] = toOrderViews([data], true);
  return NextResponse.json({ ok: true, order });
}
