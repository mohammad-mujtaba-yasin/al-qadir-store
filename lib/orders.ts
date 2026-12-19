import { z } from "zod";
import { orderItemRowSchema, orderRowSchema } from "@/lib/types-db-orders";
import type { OrderView, TimelineStep } from "@/lib/types";

// Backend. The one place orders + order_items rows become OrderView (lib/types.ts) for /track and
// /account/orders. Only confirmed orders (orders.confirmed_at, docs/migration-day9.sql) are ever shown.
// Courier, AWB and tracking link are filled by shipping (Day10); until then they stay empty.

export const ORDER_COLUMNS =
  "id, order_number, user_id, name, phone, email, address_line1, address_line2, city, state, pincode, subtotal, " +
  "shipping_fee, cod_fee, discount, total, payment_method, payment_status, razorpay_order_id, razorpay_payment_id, " +
  "order_status, awb, courier_name, tracking_url, shiprocket_order_id, shipment_id, invoice_url, notes, created_at, " +
  "updated_at, coupon_code, confirmed_at, order_items(id, order_id, product_id, variant_id, qty, price_at_purchase, " +
  "name_snapshot, created_at, updated_at, product:products(slug))";

const itemSchema = orderItemRowSchema.extend({ product: z.object({ slug: z.string() }).nullable().optional() });
export const orderWithItemsSchema = orderRowSchema.extend({
  coupon_code: z.string().nullable().optional(),
  confirmed_at: z.string().nullable().optional(),
  order_items: z.array(itemSchema),
});
export type OrderWithItems = z.infer<typeof orderWithItemsSchema>;

const STEPS = [
  ["placed", "Order placed"],
  ["packed", "Packed"],
  ["shipped", "Shipped"],
  ["out_for_delivery", "Out for delivery"],
  ["delivered", "Delivered"],
] as const;

export function timeline(status: string): TimelineStep[] {
  if (status === "cancelled") return [{ key: "cancelled", label: "Cancelled", done: true, current: true }];
  const at = Math.max(0, STEPS.findIndex(([key]) => key === status));
  return STEPS.map(([key, label], i) => ({ key, label, done: i <= at, current: i === at }));
}

const statusLabel = (status: string) =>
  status === "cancelled" ? "Cancelled" : (STEPS.find(([key]) => key === status)?.[1] ?? "Order placed");

function paymentLabel(order: OrderWithItems) {
  if (order.payment_method === "cod") return order.payment_status === "paid" ? "Cash on delivery, paid" : "Cash on delivery";
  return order.payment_status === "paid" ? "Paid online" : order.payment_status === "refunded" ? "Refunded" : "Payment pending";
}

/** withAddress: true only for the signed-in owner. The public /track view never includes the address. */
export function toOrderView(order: OrderWithItems, withAddress: boolean): OrderView {
  return {
    order_number: order.order_number,
    placed_at: order.confirmed_at ?? order.created_at,
    status: order.order_status,
    status_label: statusLabel(order.order_status),
    payment_method: order.payment_method,
    payment_label: paymentLabel(order),
    items: order.order_items.map((item) => ({
      product_id: item.product_id,
      slug: item.product?.slug ?? null,
      name: item.name_snapshot,
      qty: item.qty,
      price: item.price_at_purchase,
      lineTotal: item.price_at_purchase * item.qty,
    })),
    subtotal: order.subtotal,
    discount: order.discount,
    shipping_fee: order.shipping_fee,
    cod_fee: order.cod_fee,
    total: order.total,
    coupon_code: order.coupon_code ?? null,
    timeline: timeline(order.order_status),
    shipping: { courier: order.courier_name, awb: order.awb, tracking_url: order.tracking_url },
    address: withAddress
      ? {
          name: order.name,
          phone: order.phone,
          email: order.email,
          lines: [order.address_line1, order.address_line2 ?? "", `${order.city}, ${order.state} ${order.pincode}`].filter(Boolean),
        }
      : null,
  };
}

/** Rows -> views, newest first, confirmed only. Rows that do not parse are skipped (logged). */
export function toOrderViews(rows: unknown, withAddress: boolean): OrderView[] {
  const parsed = z.array(orderWithItemsSchema).safeParse(rows ?? []);
  if (!parsed.success) {
    console.error("toOrderViews", parsed.error.message);
    return [];
  }
  return parsed.data.filter((o) => o.confirmed_at).map((o) => toOrderView(o, withAddress));
}
