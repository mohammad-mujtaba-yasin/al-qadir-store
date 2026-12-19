import type { NextRequest } from "next/server";
import { dbError, fail, forbidden, isAdminRequest, json } from "@/lib/admin-api";
import { getOrderAdmin, orderNumberParam } from "@/lib/admin-orders";
import { timeline } from "@/lib/orders";
import { trackAwb } from "@/lib/shiprocket-book";
import { statusFromShiprocket } from "@/lib/shipping";
import { createServiceClient } from "@/lib/supabase/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET /api/shipping/track?order_number=AQ-... -> { ok, status, courier_status, timeline }
// Admin only. Asks Shiprocket for the AWB's latest status, moves the order along the timeline
// (Placed -> Packed -> Shipped -> Out for delivery -> Delivered) and stamps shipped_at / delivered_at.
// Customers see the result on /track and /account/orders; they never call Shiprocket themselves.
export async function GET(request: NextRequest) {
  if (!(await isAdminRequest(request))) return forbidden();
  const orderNumber = orderNumberParam.safeParse(request.nextUrl.searchParams.get("order_number"));
  if (!orderNumber.success) return fail("Unknown order", 404);

  try {
    const db = createServiceClient();
    const found = await getOrderAdmin(db, orderNumber.data);
    if (!found) return fail("Unknown order", 404);
    const { order } = found;
    const awb = order.shipping.awb;
    const courierStatus = awb ? await trackAwb(awb) : "";
    const next = courierStatus ? statusFromShiprocket(courierStatus, order.status) : order.status;

    if (next !== order.status) {
      const now = new Date().toISOString();
      const { error } = await db
        .from("orders")
        .update({
          order_status: next,
          ...(next === "shipped" ? { shipped_at: now } : {}),
          ...(next === "delivered" ? { delivered_at: now } : {}),
        })
        .eq("id", order.id);
      if (error) return dbError("api/shipping/track", error);
    }
    return json({ ok: true, status: next, courier_status: courierStatus || null, timeline: timeline(next) });
  } catch (error) {
    console.error("api/shipping/track", error instanceof Error ? error.message : "failed");
    return fail("Could not reach the courier. Try again later.", 502);
  }
}
