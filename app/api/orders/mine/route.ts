import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { ORDER_COLUMNS, toOrderViews } from "@/lib/orders";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET /api/orders/mine -> { ok, orders[] } the signed-in customer's confirmed orders, newest first.
// Uses the customer's own cookie client, so RLS (auth.uid() = user_id) decides; no service key here.
export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ ok: false, error: "Please sign in." }, { status: 401 });

  const { data, error } = await session.supabase
    .from("orders")
    .select(ORDER_COLUMNS)
    .eq("user_id", session.user.id)
    .not("confirmed_at", "is", null)
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) {
    console.error("api/orders/mine", error.message);
    return NextResponse.json({ ok: false, error: "Could not load your orders." }, { status: 500 });
  }
  return NextResponse.json({ ok: true, orders: toOrderViews(data, true) });
}
