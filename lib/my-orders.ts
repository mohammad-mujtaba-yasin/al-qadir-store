import type { Session } from "@/lib/auth";
import { ORDER_COLUMNS, toOrderViews } from "@/lib/orders";
import type { OrderView } from "@/lib/types";

// Backend. The signed-in customer's own orders for /account/orders, read with their cookie client:
// RLS (auth.uid() = user_id) means another customer's order simply does not come back.

export async function getMyOrders({ supabase, user }: Session, orderNumber?: string): Promise<OrderView[]> {
  let query = supabase
    .from("orders")
    .select(ORDER_COLUMNS)
    .eq("user_id", user.id)
    .not("confirmed_at", "is", null)
    .order("created_at", { ascending: false })
    .limit(50);
  if (orderNumber) query = query.eq("order_number", orderNumber);
  const { data, error } = await query;
  if (error) console.error("getMyOrders", error.message);
  return toOrderViews(data ?? [], true);
}
