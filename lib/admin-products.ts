import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { optionalInput } from "@/lib/admin-categories";

// Admin products: input rules (shared by the form and the API) and the service-role queries.
// Only app/api/admin/** calls the queries, after the 403 check, passing the service client in. zod 3.23.8.

const flag = (fallback: boolean) => z.boolean().default(fallback);
const notesInput = z
  .union([z.array(z.string()), z.string()])
  .transform((value) => (Array.isArray(value) ? value : value.split(",")).map((note) => note.trim()).filter(Boolean))
  .pipe(z.array(z.string().max(30, "Keep each note under 30 characters")).max(8, "At most 8 notes"));

const productFields = z.object({
  name: z.string().trim().min(2, "Enter a name").max(60, "Keep it under 60 characters"),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use small letters, numbers and dashes, like rooh-al-arab")
    .max(60, "Keep it under 60 characters"),
  category_id: z.string().uuid("Choose a category"),
  short_description: optionalInput(160),
  description: optionalInput(2000),
  price: z.coerce.number().int("Whole rupees only").min(1, "Enter the price").max(100000),
  mrp: z.coerce.number().int("Whole rupees only").min(1, "Enter the MRP").max(100000),
  scent_notes: notesInput,
  family: optionalInput(30),
  stock_qty: z.coerce.number().int().min(0, "Stock cannot be negative").max(100000),
  sort_order: z.coerce.number().int().min(0).max(9999),
  is_active: flag(true),
  is_featured: flag(false),
  is_bestseller: flag(false),
  is_new_arrival: flag(false),
  /** Photo order / removal only; new photos come through the image route. */
  images: z.array(z.string().url()).max(8, "At most 8 photos"),
});

const mrpRule = (d: { price?: number; mrp?: number }) => d.price === undefined || d.mrp === undefined || d.mrp >= d.price;
const mrpIssue = { message: "MRP must be at least the price", path: ["mrp"] };

export const productInputSchema = productFields.omit({ images: true }).refine(mrpRule, mrpIssue);
export const productPatchSchema = productFields.partial().refine(mrpRule, mrpIssue);
export type ProductInput = z.input<typeof productInputSchema>;

const adminProductSchema = productFields.omit({ scent_notes: true }).extend({
  id: z.string().uuid(),
  scent_notes: z.array(z.string()),
  short_description: z.string().nullable(),
  description: z.string().nullable(),
  family: z.string().nullable(),
  images: z.array(z.string()),
});
export type AdminProductRow = z.infer<typeof adminProductSchema>;

const categoryOptionSchema = z.object({ id: z.string().uuid(), name: z.string(), is_active: z.boolean() });
export type CategoryOption = z.infer<typeof categoryOptionSchema>;

const ADMIN_COLUMNS =
  "id, name, slug, category_id, short_description, description, price, mrp, scent_notes, family, stock_qty, " +
  "sort_order, is_active, is_featured, is_bestseller, is_new_arrival, images";

/** Every product (hidden too) in sort_order, plus every category for the pickers. */
export async function listProductsAdmin(db: SupabaseClient) {
  const [products, categories] = await Promise.all([
    db.from("products").select(ADMIN_COLUMNS).order("sort_order").order("name"),
    db.from("categories").select("id, name, is_active").order("sort_order"),
  ]);
  if (products.error) throw new Error(`listProductsAdmin: ${products.error.message}`);
  if (categories.error) throw new Error(`listProductsAdmin categories: ${categories.error.message}`);
  return {
    products: z.array(adminProductSchema).parse(products.data ?? []),
    categories: z.array(categoryOptionSchema).parse(categories.data ?? []),
  };
}

/**
 * The product's copies of its category's size, badge, weight and box (the DB needs them on the row).
 * Pages always read these from the category; this only keeps the copies in step. Null = no such category.
 */
export async function categoryCopies(db: SupabaseClient, categoryId: string) {
  const { data, error } = await db
    .from("categories")
    .select("size_label, badge, weight_kg, box")
    .eq("id", categoryId)
    .maybeSingle();
  if (error) throw new Error(`categoryCopies: ${error.message}`);
  if (!data) return null;
  const [length, breadth, height] = String(data.box ?? "").split("x").map(Number);
  const dims = length && breadth && height ? { length_cm: length, breadth_cm: breadth, height_cm: height } : {};
  return { size_label: data.size_label as string, badge: data.badge as string | null, weight_kg: data.weight_kg, ...dims };
}
