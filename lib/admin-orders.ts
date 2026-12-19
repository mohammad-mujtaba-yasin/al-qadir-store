import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { orderNumberSchema } from "@/lib/checkout";
import { ORDER_COLUMNS, orderWithItemsSchema, toOrderView } from "@/lib/orders";
import type { ParcelItem } from "@/lib/shipping";
import type { OrderView } from "@/lib/types";

// Admin orders: query rules (shared by the admin pages and the API) and service-role reads. Only
// app/api/admin/orders/** and app/api/shipping/** call these, after the 403 admin check.

export const ORDER_STATUSES = ["placed", "packed", "shipped", "out_for_delivery", "delivered", "cancelled"] as const;
export const orderListQuerySchema = z.object({
  q: z.string().trim().max(60).regex(/^[^,()%*:"'\\]*$/, "Search cannot contain , ( ) % * : or quotes").default(""),
  /** "needs_refund" = paid online but never confirmed (the item sold out at the last moment): refund these. */
  status: z.union([z.enum(ORDER_STATUSES), z.literal(""), z.literal("needs_refund")]).default(""),
  page: z.coerce.number().int().min(1).max(500).default(1),
});
export const orderPatchSchema = z
  .object({
    order_status: z.enum(ORDER_STATUSES),
    awb: z.string().trim().max(40).regex(/^[A-Za-z0-9-]*$/, "Letters, numbers and dashes only"),
    courier_name: z.string().trim().max(60),
    tracking_url: z.union([z.string().trim().url().startsWith("https://"), z.literal("")]),
    payment_status: z.enum(["pending", "paid", "failed", "refunded"]),
    notes: z.string().trim().max(500),
  })
  .partial();
export const orderNumberParam = orderNumberSchema;

export type AdminOrder = OrderView & {
  id: string;
  payment_status: string;
  notes: string | null;
  courier_company_id: number | null;
  shipping_charge: number | null;
  shipment_booked: boolean;
};

const PAGE = 20;
const EXTRA = ", courier_company_id, shipping_charge, shipped_at, delivered_at";

function toAdminOrder(row: unknown): AdminOrder | null {
  const parsed = orderWithItemsSchema
    .extend({ courier_company_id: z.number().nullable().optional(), shipping_charge: z.coerce.number().nullable().optional() })
    .safeParse(row);
  if (!parsed.success || (!parsed.data.confirmed_at && parsed.data.payment_status !== "paid")) return null;
  const o = parsed.data;
  return {
    ...toOrderView(o, true),
    id: o.id,
    payment_status: o.payment_status,
    notes: o.notes,
    courier_company_id: o.courier_company_id ?? null,
    shipping_charge: o.shipping_charge ?? null,
    shipment_booked: !!o.shipment_id,
  };
}

/** Confirmed orders, newest first, searchable by order number, name, phone or email. */
export async function listOrdersAdmin(db: SupabaseClient, { q, status, page }: z.infer<typeof orderListQuerySchema>) {
  let query = db.from("orders").select(ORDER_COLUMNS + EXTRA, { count: "exact" });
  if (status === "needs_refund") query = query.is("confirmed_at", null).eq("payment_status", "paid");
  else query = query.not("confirmed_at", "is", null);
  if (status && status !== "needs_refund") query = query.eq("order_status", status);
  if (q) query = query.or(`order_number.ilike.%${q}%,name.ilike.%${q}%,phone.ilike.%${q}%,email.ilike.%${q}%`);
  const from = (page - 1) * PAGE;
  const { data, error, count } = await query.order("created_at", { ascending: false }).range(from, from + PAGE - 1);
  if (error) throw new Error(`listOrdersAdmin: ${error.message}`);
  const orders = (data ?? []).map(toAdminOrder).filter((o): o is AdminOrder => o !== null);
  return { orders, matched: count ?? orders.length, page, pageSize: PAGE };
}

/** One confirmed order plus what the shipping routes need: parcel items (weight + box per product). */
export async function getOrderAdmin(db: SupabaseClient, orderNumber: string) {
  const { data, error } = await db
    .from("orders")
    .select(ORDER_COLUMNS + EXTRA)
    .eq("order_number", orderNumber)
    .not("confirmed_at", "is", null)
    .maybeSingle();
  if (error) throw new Error(`getOrderAdmin: ${error.message}`);
  const order = data ? toAdminOrder(data) : null;
  if (!order) return null;

  const ids = order.items.map((item) => item.product_id).filter((id): id is string => !!id);
  const { data: products } = await db
    .from("products")
    .select("id, weight_kg, length_cm, breadth_cm, height_cm")
    .in("id", ids.length > 0 ? ids : ["00000000-0000-0000-0000-000000000000"]);
  const byId = new Map((products ?? []).map((p) => [String(p.id), p]));
  const parcelItems: ParcelItem[] = order.items.map((item) => {
    const p = item.product_id ? byId.get(item.product_id) : undefined;
    return {
      qty: item.qty,
      weight_kg: Number(p?.weight_kg ?? 0.2),
      length_cm: Number(p?.length_cm ?? 12),
      breadth_cm: Number(p?.breadth_cm ?? 10),
      height_cm: Number(p?.height_cm ?? 8),
    };
  });
  return { order, row: data as unknown as Record<string, unknown>, parcelItems };
}
