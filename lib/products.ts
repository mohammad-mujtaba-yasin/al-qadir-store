import { z } from "zod";
import { CATALOG_REVALIDATE, getActiveProducts } from "@/lib/catalog-server";
import { toProduct } from "@/lib/shop";
import { createPublicClient } from "@/lib/supabase/client";
import type { Product, ProductDetail, Review, StockHint, Variant } from "@/lib/types";
import type { ProductWithCategory } from "@/lib/types-db";

// Backend. Product page data: builds ProductDetail on top of toProduct (lib/shop.ts, the one mapping point).
// Anon client, no cookies, cached 1 hour. Explicit column lists only: no reviewer ids, no exact stock.

const LOW_STOCK = 5;
const RELATED_MAX = 4;

const reviewSchema = z.object({
  id: z.string(),
  rating: z.number().int(),
  title: z.string().nullable(),
  comment: z.string().nullable(),
  is_verified: z.boolean().optional(),
  order_id: z.string().nullable().optional(),
  created_at: z.string(),
});
const REVIEW_COLUMNS = "id, rating, title, comment, is_verified, created_at";
// Before docs/migration-day7.sql runs there is no is_verified column (Postgres 42703); after it, order_id
// is no longer readable. So: try the hardened columns, fall back once. order_id stays on the server either way.
const REVIEW_COLUMNS_BEFORE_MIGRATION = "id, rating, title, comment, order_id, created_at";
const variantSchema = z.object({
  id: z.string(),
  name: z.string(),
  price: z.number().int(),
  mrp: z.number().int(),
  is_default: z.boolean(),
});
const imageSchema = z.object({ url: z.string() });

export function stockHint(qty: number): StockHint {
  if (qty <= 0) return { state: "out", label: "Out of stock" };
  if (qty <= LOW_STOCK) return { state: "low", label: `Only ${qty} left` };
  return { state: "in", label: "In stock, ships in 24-48 hours" };
}

type PublicDb = NonNullable<ReturnType<typeof createPublicClient>>;
const getReviews = (db: PublicDb, productId: string, columns: string) =>
  db
    .from("reviews")
    .select(columns)
    .eq("product_id", productId)
    .eq("is_approved", true)
    .order("created_at", { ascending: false })
    .limit(20);

/** Approved reviews, active variants and active gallery rows. Each read fails soft to an empty list. */
async function getExtras(productId: string) {
  const db = createPublicClient(CATALOG_REVALIDATE);
  if (!db) return { reviews: [], variants: [], gallery: [] };
  const [reviews, variants, gallery] = await Promise.all([
    getReviews(db, productId, REVIEW_COLUMNS).then((result) =>
      result.error?.code === "42703" ? getReviews(db, productId, REVIEW_COLUMNS_BEFORE_MIGRATION) : result,
    ),
    db
      .from("product_variants")
      .select("id, name, price, mrp, is_default")
      .eq("product_id", productId)
      .eq("is_active", true)
      .order("is_default", { ascending: false }),
    db.from("product_images").select("url").eq("product_id", productId).eq("is_active", true).order("sort_order"),
  ]);
  for (const result of [reviews, variants, gallery]) if (result.error) console.error("product extras", result.error.message);
  const parse = <T extends z.ZodTypeAny>(schema: T, rows: unknown): z.infer<T>[] => {
    const parsed = z.array(schema).safeParse(rows ?? []);
    return parsed.success ? parsed.data : [];
  };
  return {
    reviews: parse(reviewSchema, reviews.data),
    variants: parse(variantSchema, variants.data),
    gallery: parse(imageSchema, gallery.data).map((image) => image.url),
  };
}

/** Same category first, then same scent family; never the product itself. */
function relatedTo(row: ProductWithCategory, rows: ProductWithCategory[]): Product[] {
  const others = rows.filter((other) => other.id !== row.id);
  const sameCategory = others.filter((other) => other.category_id === row.category_id);
  const sameFamily = others.filter((other) => !!row.family && other.family === row.family);
  return Array.from(new Set([...sameCategory, ...sameFamily])).slice(0, RELATED_MAX).map(toProduct);
}

/** Active products in active categories only; anything else is null (the page shows 404). */
export async function getProductDetail(slug: string): Promise<{ product: ProductDetail; related: Product[] } | null> {
  const rows = await getActiveProducts();
  const row = rows.find((item) => item.slug === slug);
  if (!row) return null;

  const extras = await getExtras(row.id);
  const variants: Variant[] = extras.variants.map((v) => ({
    id: v.id,
    name: v.name,
    price: v.price,
    mrp: v.mrp,
    inStock: true, // per-variant stock arrives with real variants; today products.stock_qty is the stock
    isDefault: v.is_default,
  }));
  const reviews: Review[] = extras.reviews.map(({ order_id, is_verified, ...review }) => ({
    ...review,
    verified: is_verified ?? !!order_id,
  }));
  // products.images is the list the admin edits today. product_images is for a later gallery editor:
  // its rows win only once someone adds them (the table is empty now).
  const images = extras.gallery.length > 0 ? extras.gallery : row.images;

  const product: ProductDetail = {
    ...toProduct(row),
    mrp: row.mrp,
    image_url: images[0] ?? null,
    short_description: row.short_description,
    description: row.description,
    scent_notes: row.scent_notes,
    images,
    rating_avg: row.rating_avg,
    rating_count: row.rating_count,
    stock: stockHint(row.stock_qty),
    variants,
    reviews,
  };
  return { product, related: relatedTo(row, rows) };
}

export async function getActiveProductSlugs(): Promise<string[]> {
  return (await getActiveProducts()).map((row) => row.slug);
}
