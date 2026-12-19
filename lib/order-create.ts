import type { SupabaseClient } from "@supabase/supabase-js";
import { newOrderNumber, type CheckoutInput } from "@/lib/checkout";
import type { CartQuote } from "@/lib/types";

// Backend. Writes a checkout as an unconfirmed order (orders + order_items) with the service client, from
// a quote the server just priced from the DB. Nothing from the browser is trusted for money: prices,
// shipping, COD fee, discount and total all come from `quote`. The order becomes real only through
// confirm_order() (COD confirm or a verified Razorpay payment), which also takes the stock.

export type DraftOrder = { id: string; order_number: string; total: number };

export async function createDraftOrder(
  db: SupabaseClient,
  input: CheckoutInput,
  quote: CartQuote,
  userId: string | null,
): Promise<DraftOrder> {
  const row = {
    user_id: userId,
    name: input.name,
    phone: input.phone,
    email: input.email,
    address_line1: input.address_line1,
    address_line2: input.address_line2,
    city: input.city,
    state: input.state,
    pincode: input.pincode,
    subtotal: quote.subtotal,
    shipping_fee: quote.shipping,
    cod_fee: quote.codFee,
    discount: quote.discount,
    total: quote.total,
    payment_method: input.payment_method,
    coupon_code: quote.coupon?.ok ? quote.coupon.code : null,
  };

  let order: DraftOrder | null = null;
  for (let attempt = 0; attempt < 3 && !order; attempt++) {
    const { data, error } = await db
      .from("orders")
      .insert({ ...row, order_number: newOrderNumber() })
      .select("id, order_number, total")
      .single();
    if (error && error.code !== "23505") throw new Error(`createDraftOrder: ${error.message}`);
    if (data) order = data as DraftOrder;
  }
  if (!order) throw new Error("createDraftOrder: could not get a unique order number");

  const items = quote.lines.map((line) => ({
    order_id: order.id,
    product_id: line.id,
    qty: line.qty,
    price_at_purchase: line.price,
    name_snapshot: `${line.name}${line.size_label ? ` ${line.size_label}` : ""}`,
  }));
  const saved = await db.from("order_items").insert(items);
  if (saved.error) {
    await db.from("orders").delete().eq("id", order.id); // our own unconfirmed draft, never a real order
    throw new Error(`createDraftOrder items: ${saved.error.message}`);
  }
  return order;
}

/** Loads an order for a follow-up call (pay / verify / confirm). Null when it does not exist. */
export async function loadOrder(db: SupabaseClient, orderId: string) {
  const { data, error } = await db
    .from("orders")
    .select("id, order_number, total, payment_method, payment_status, razorpay_order_id, confirmed_at, name, email, phone")
    .eq("id", orderId)
    .maybeSingle();
  if (error) throw new Error(`loadOrder: ${error.message}`);
  return data as {
    id: string;
    order_number: string;
    total: number;
    payment_method: "prepaid" | "cod";
    payment_status: string;
    razorpay_order_id: string | null;
    confirmed_at: string | null;
    name: string;
    email: string;
    phone: string;
  } | null;
}
