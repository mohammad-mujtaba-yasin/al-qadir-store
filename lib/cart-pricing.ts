import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { parseCart } from "@/lib/cart";
import { shapeFor } from "@/lib/catalog";
import { checkCoupon } from "@/lib/coupons";
import { freeShippingGap, shippingForCart, type ShippingRule } from "@/lib/fees";
import { stockHint } from "@/lib/products";
import { getFees } from "@/lib/site";
import { createPublicClient } from "@/lib/supabase/client";
import type { CartLine, CartQuote, CouponResult } from "@/lib/types";

// Backend. Prices a cart from the database: the browser sends only ids + qty (and maybe a coupon code).
// Fresh read every time (no cache) so a price change shows at once. Hidden products, products in hidden
// categories and sold-out products come back in `removed`. Checkout (Day9) repeats this with the service role.

const rowSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  price: z.number().int(),
  mrp: z.number().int(),
  images: z.array(z.string()),
  stock_qty: z.number().int(),
  is_free_shipping: z.boolean(),
  shipping_fee_override: z.number().int().nullable(),
  category: z.object({ name: z.string(), size_label: z.string(), badge: z.string().nullable() }),
});

const COLUMNS =
  "id, slug, name, price, mrp, images, stock_qty, is_free_shipping, shipping_fee_override, " +
  "category:categories!inner(name, size_label, badge)";

/**
 * Untrusted body ({ items, code?, payment_method? }) -> server-priced quote. `couponDb` is the service client
 * (coupons). payment_method "cod" adds the COD fee from settings; anything else adds none.
 */
export async function quoteCart(body: unknown, couponDb: SupabaseClient | null): Promise<CartQuote> {
  const items = parseCart((body as { items?: unknown })?.items);
  const rawCode = (body as { code?: unknown })?.code;
  const cod = (body as { payment_method?: unknown })?.payment_method === "cod";
  const fees = await getFees();

  const db = createPublicClient();
  // No database = an error, never "everything is gone" (that would empty the shopper's cart).
  if (!db) throw new Error("quoteCart: Supabase is not configured");
  const found = new Map<string, z.infer<typeof rowSchema>>();
  if (items.length > 0) {
    const { data, error } = await db
      .from("products")
      .select(COLUMNS)
      .in("id", items.map((item) => item.id))
      .eq("is_active", true);
    if (error) throw new Error(`quoteCart: ${error.message}`);
    for (const row of z.array(rowSchema).parse(data ?? [])) found.set(row.id, row);
  }

  const lines: CartLine[] = [];
  const rules: ShippingRule[] = [];
  const removed: string[] = [];
  for (const item of items) {
    const row = found.get(item.id);
    if (!row || row.stock_qty <= 0) {
      removed.push(item.id);
      continue;
    }
    const qty = Math.min(item.qty, row.stock_qty);
    rules.push({ free: row.is_free_shipping, override: row.shipping_fee_override });
    lines.push({
      id: row.id,
      slug: row.slug,
      name: row.name,
      image_url: row.images[0] ?? null,
      size_label: row.category.size_label,
      badge: row.category.badge,
      shape: shapeFor(row.category),
      price: row.price,
      mrp: row.mrp,
      qty,
      lineTotal: row.price * qty,
      stock: stockHint(row.stock_qty),
    });
  }

  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  let coupon: CouponResult | null = null;
  if (typeof rawCode === "string" && rawCode.trim() && couponDb && subtotal > 0) {
    coupon = await checkCoupon(couponDb, rawCode, subtotal);
  }
  const discount = coupon?.ok ? coupon.discount : 0;
  // Free shipping is judged on the amount actually paid for products (after the coupon).
  const afterDiscount = subtotal - discount;
  const shipping = shippingForCart(afterDiscount, rules, fees);
  const allFree = rules.length > 0 && rules.every((rule) => rule.free);
  const codFee = cod && subtotal > 0 ? fees.codFee : 0;

  return {
    lines,
    removed,
    subtotal,
    discount,
    shipping,
    freeShippingGap: allFree ? 0 : subtotal > 0 ? freeShippingGap(afterDiscount, fees) : fees.freeShippingThreshold,
    codFee,
    total: afterDiscount + shipping + codFee,
    coupon,
  };
}
