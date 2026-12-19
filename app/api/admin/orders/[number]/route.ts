import type { NextRequest } from "next/server";
import { dbError, fail, firstIssue, forbidden, isAdminRequest, json } from "@/lib/admin-api";
import { getOrderAdmin, orderNumberParam, orderPatchSchema } from "@/lib/admin-orders";
import { whatsappLink } from "@/lib/admin-customers";
import { trackingUrlFor } from "@/lib/shipping";
import { createServiceClient } from "@/lib/supabase/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = { params: Promise<{ number: string }> };

// GET   /api/admin/orders/:number -> { ok, order, call_url, whatsapp_url } (support links: settings prefill only)
// PATCH /api/admin/orders/:number { order_status?, awb?, courier_name?, tracking_url?, payment_status?, notes? }
//       Manual fallback for when Shiprocket cannot book: type the AWB and courier by hand.
async function orderFor(request: NextRequest, { params }: Context) {
  if (!(await isAdminRequest(request))) return { error: forbidden() };
  const number = orderNumberParam.safeParse(decodeURIComponent((await params).number));
  if (!number.success) return { error: fail("Unknown order", 404) };
  const db = createServiceClient();
  const found = await getOrderAdmin(db, number.data);
  return found ? { db, found } : { error: fail("Unknown order", 404) };
}

export async function GET(request: NextRequest, context: Context) {
  const result = await orderFor(request, context);
  if ("error" in result) return result.error;
  const { order } = result.found;
  const prefill = await result.db.from("settings").select("value").eq("key", "whatsapp_prefill").maybeSingle();
  const phone = order.address?.phone ?? null;
  return json({
    ok: true,
    order,
    call_url: phone ? `tel:+91${phone}` : null,
    // WhatsApp support only: settings prefill text, never price, cart or order details.
    whatsapp_url: whatsappLink(phone, typeof prefill.data?.value === "string" ? prefill.data.value : ""),
  });
}

export async function PATCH(request: NextRequest, context: Context) {
  const input = orderPatchSchema.safeParse(await request.clone().json().catch(() => null));
  const result = await orderFor(request, context);
  if ("error" in result) return result.error;
  if (!input.success) return fail(firstIssue(input.error));
  if (Object.keys(input.data).length === 0) return fail("Nothing to change");

  const update: Record<string, unknown> = { ...input.data };
  if (input.data.awb === "") update.awb = null;
  if (input.data.awb && !input.data.tracking_url) update.tracking_url = trackingUrlFor(input.data.awb);
  if (input.data.tracking_url === "") update.tracking_url = null;
  const now = new Date().toISOString();
  if (input.data.order_status === "shipped") update.shipped_at = now;
  if (input.data.order_status === "delivered") update.delivered_at = now;

  const { error } = await result.db.from("orders").update(update).eq("id", result.found.order.id);
  if (error) return dbError("api/admin/orders PATCH", error);
  return json({ ok: true });
}
