import type { NextRequest } from "next/server";
import { fail, forbidden, isAdminRequest, json } from "@/lib/admin-api";
import { createServiceClient } from "@/lib/supabase/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const LOW_STOCK = 5;

// GET /api/admin/stats -> { ok, counts } for the admin home: orders to ship, today's orders, low stock,
// reviews waiting for approval, active products and categories. Counts only, no customer data.
export async function GET(request: NextRequest) {
  if (!(await isAdminRequest(request))) return forbidden();
  const db = createServiceClient();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const count = (q: PromiseLike<{ count: number | null; error: { message: string } | null }>) =>
    Promise.resolve(q).then((r) => {
      if (r.error) throw new Error(r.error.message);
      return r.count ?? 0;
    });
  const head = { count: "exact" as const, head: true };
  try {
    const [toShip, todayOrders, lowStock, reviews, products, categories, needsRefund] = await Promise.all([
      count(db.from("orders").select("id", head).not("confirmed_at", "is", null).in("order_status", ["placed", "packed"])),
      count(db.from("orders").select("id", head).gte("confirmed_at", today.toISOString())),
      count(db.from("products").select("id", head).eq("is_active", true).lte("stock_qty", LOW_STOCK)),
      count(db.from("reviews").select("id", head).eq("is_approved", false)),
      count(db.from("products").select("id", head).eq("is_active", true)),
      count(db.from("categories").select("id", head).eq("is_active", true)),
      // Paid online but the item sold out before confirming: refund these in the Razorpay dashboard.
      count(db.from("orders").select("id", head).is("confirmed_at", null).eq("payment_status", "paid")),
    ]);
    return json({ ok: true, counts: { toShip, todayOrders, lowStock, reviews, products, categories, needsRefund } });
  } catch (error) {
    console.error("api/admin/stats", error instanceof Error ? error.message : "failed");
    return fail("Could not load counts.", 500);
  }
}
