import type { NextRequest } from "next/server";
import { z } from "zod";
import { fail, forbidden, isAdminRequest, json } from "@/lib/admin-api";
import { getOrderAdmin, orderNumberParam } from "@/lib/admin-orders";
import { getRates, pickup, shiprocketMode } from "@/lib/shiprocket";
import { parcelFor, sortCheapest } from "@/lib/shipping";
import { createServiceClient } from "@/lib/supabase/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const bodySchema = z.object({ order_number: orderNumberParam });

// POST /api/shipping/rates { order_number } -> { ok, rates[] cheapest first, selected, parcel, mode, pickup }
// Admin only. Surface couriers for this order's pincode and parcel (weight + box from the products'
// categories). `selected` is the cheapest, pre-ticked in admin. mode "test" = no Shiprocket login (dev).
export async function POST(request: NextRequest) {
  if (!(await isAdminRequest(request))) return forbidden();
  const body = bodySchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return fail("Unknown order", 404);

  try {
    const db = createServiceClient();
    const found = await getOrderAdmin(db, body.data.order_number);
    if (!found) return fail("Unknown order", 404);
    const { order, row, parcelItems } = found;
    const parcel = parcelFor(parcelItems);
    const cod = order.payment_method === "cod";
    const rates = sortCheapest(await getRates(String(row.pincode), parcel, cod, order.total));
    return json({
      ok: true,
      rates,
      selected: rates[0]?.courier_company_id ?? null,
      parcel,
      mode: shiprocketMode(),
      pickup: { location: pickup().location, pincode: pickup().pincode },
    });
  } catch (error) {
    console.error("api/shipping/rates", error instanceof Error ? error.message : "failed");
    return fail("Could not get courier rates. Try again, or enter the AWB by hand.", 502);
  }
}
