import type { NextRequest } from "next/server";
import { z } from "zod";
import { dbError, fail, forbidden, isAdminRequest, json } from "@/lib/admin-api";
import { getOrderAdmin, orderNumberParam } from "@/lib/admin-orders";
import { getRates } from "@/lib/shiprocket";
import { bookCourier, type BookingOrder } from "@/lib/shiprocket-book";
import { parcelFor, trackingUrlFor } from "@/lib/shipping";
import { createServiceClient } from "@/lib/supabase/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const bodySchema = z.object({ order_number: orderNumberParam, courier_company_id: z.number().int().positive() });

// POST /api/shipping/confirm { order_number, courier_company_id } -> { ok, awb, courier_name, tracking_url }
// Admin only. One click: books the chosen courier (or changes it: the old AWB is cancelled first) and saves
// AWB, courier, tracking link, courier id and our shipping cost on the order. The courier id must be in the
// live rate list for this order, so a stale or forged id is refused. A placed order becomes "packed".
export async function POST(request: NextRequest) {
  if (!(await isAdminRequest(request))) return forbidden();
  const body = bodySchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return fail("Choose a courier.");

  try {
    const db = createServiceClient();
    // Booking lock FIRST (docs/migration-day11.sql), then read the order: a second Confirm within 2 minutes
    // is refused, and the booking below always sees the latest AWB (so a change cancels the right one).
    const stale = new Date(Date.now() - 120_000).toISOString();
    const claimed = await db
      .from("orders")
      .update({ shipping_lock_at: new Date().toISOString() })
      .eq("order_number", body.data.order_number)
      .not("confirmed_at", "is", null)
      .or(`shipping_lock_at.is.null,shipping_lock_at.lt.${stale}`)
      .select("id");
    if (claimed.error) return dbError("shipping lock", claimed.error);
    if (!claimed.data?.length) return fail("Unknown order, or a booking for it is already running.", 409);
    const lockedId = String(claimed.data[0].id);
    const release = () => db.from("orders").update({ shipping_lock_at: null }).eq("id", lockedId);

    try {
    const found = await getOrderAdmin(db, body.data.order_number);
    if (!found) return fail("Unknown order", 404);
    const { order, row, parcelItems } = found;
    if (order.status === "delivered" || order.status === "cancelled") return fail(`This order is ${order.status}.`, 409);

    const parcel = parcelFor(parcelItems);
    const rates = await getRates(String(row.pincode), parcel, order.payment_method === "cod", order.total);
    const rate = rates.find((r) => r.courier_company_id === body.data.courier_company_id);
    if (!rate) return fail("That courier is not available for this parcel any more. Refresh the rates.", 409);

    const booking = await bookCourier(
      {
        ...(row as unknown as BookingOrder),
        items: order.items.map((i, n) => ({ name: i.name, sku: i.slug ?? `item-${n + 1}`, qty: i.qty, price: i.price })),
      },
      parcel,
      rate.courier_company_id,
      rate.courier_name,
      async () => {
        await db.from("orders").update({ awb: null, tracking_url: null, courier_name: null }).eq("id", order.id);
      },
    );

    const { error } = await db
      .from("orders")
      .update({
        awb: booking.awb,
        courier_name: booking.courier_name,
        tracking_url: trackingUrlFor(booking.awb),
        courier_company_id: rate.courier_company_id,
        shipping_charge: rate.charge,
        shiprocket_order_id: booking.shiprocket_order_id ?? row.shiprocket_order_id ?? null,
        shipment_id: booking.shipment_id ?? row.shipment_id ?? null,
        ...(order.status === "placed" ? { order_status: "packed" } : {}),
      })
      .eq("id", order.id);
    if (error) return dbError("api/shipping/confirm", error);

    return json({ ok: true, awb: booking.awb, courier_name: booking.courier_name, tracking_url: trackingUrlFor(booking.awb) });
    } finally {
      await release();
    }
  } catch (error) {
    console.error("api/shipping/confirm", error instanceof Error ? error.message : "failed");
    const offline = error instanceof Error && error.message.startsWith("Shiprocket is not connected");
    return fail(offline ? "Shiprocket is not connected. Enter the AWB by hand." : "Could not book the courier. If an AWB was cancelled, book again.", 502);
  }
}
