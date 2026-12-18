import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { categoryRowSchema } from "@/lib/types-db";

// Admin categories: input rules (shared by the form and the API) and the list query.
// The query needs the service client (inactive rows too), so only app/api/admin/** calls it,
// after the 403 admin check, and passes the client in. zod 3.23.8 API only.

const optional = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Keep it under ${max} characters`)
    .optional()
    .transform((value) => value || null);

export const categoryInputSchema = z.object({
  name: z.string().trim().min(2, "Enter a name").max(40, "Keep it under 40 characters"),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use small letters, numbers and dashes, like gift-sets")
    .max(40, "Keep it under 40 characters"),
  description: optional(200),
  size_label: z.string().trim().max(12, "Keep it short, like 12ml").default(""),
  badge: optional(30),
  weight_kg: z.coerce.number().positive("Enter the packed weight in kg").max(30, "Too heavy"),
  box: z
    .string()
    .trim()
    .regex(/^(\d{1,3}x\d{1,3}x\d{1,3})?$/, "Use LxBxH in cm, like 12x10x8")
    .optional()
    .transform((value) => value || null),
  sort_order: z.coerce.number().int().min(0).max(999),
  is_active: z.boolean().default(true),
});
export const categoryPatchSchema = categoryInputSchema.partial();
export const moveProductSchema = z.object({ category_id: z.string().uuid() });
export const idSchema = z.string().uuid();

export type CategoryInput = z.input<typeof categoryInputSchema>;

const adminProductSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  category_id: z.string().uuid(),
  is_active: z.boolean(),
});
export type AdminProduct = z.infer<typeof adminProductSchema>;
export type AdminCategory = z.infer<typeof categoryRowSchema> & { products: AdminProduct[] };

/** Every category (active or not) in sort_order, each with all of its products. */
export async function listCategoriesAdmin(db: SupabaseClient): Promise<AdminCategory[]> {
  const [categories, products] = await Promise.all([
    db.from("categories").select("*").order("sort_order").order("name"),
    db.from("products").select("id, name, category_id, is_active").order("sort_order"),
  ]);
  if (categories.error) throw new Error(`listCategoriesAdmin: ${categories.error.message}`);
  if (products.error) throw new Error(`listCategoriesAdmin products: ${products.error.message}`);

  const productRows = z.array(adminProductSchema).parse(products.data ?? []);
  return z
    .array(categoryRowSchema)
    .parse(categories.data ?? [])
    .map((category) => ({ ...category, products: productRows.filter((p) => p.category_id === category.id) }));
}

/** "...storage/v1/object/public/categories/abc.webp" -> "abc.webp"; null for any other URL. */
export function categoryImagePath(url: string | null): string | null {
  const marker = "/storage/v1/object/public/categories/";
  const at = url?.indexOf(marker) ?? -1;
  return url && at >= 0 ? url.slice(at + marker.length) : null;
}
