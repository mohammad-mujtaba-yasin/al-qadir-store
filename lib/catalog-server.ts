import { z } from "zod";
import { createPublicClient } from "@/lib/supabase/client";
import {
  categoryRowSchema,
  homepageSectionRowSchema,
  productWithCategorySchema,
  type CategoryRow,
  type HomepageSectionRow,
  type ProductWithCategory,
} from "@/lib/types-db";

// Public catalog reads for static pages (homepage, shop): anon client, no cookies, cached 1 hour.
// Read-only. Prices here are for display; checkout APIs always recalculate from the DB.
// Missing keys -> empty lists, so the build never crashes.
// Query error -> throw, so ISR keeps serving the last good page.

export const CATALOG_REVALIDATE = 3600;

// !inner + RLS: products whose category is inactive are hidden too.
const PRODUCT_SELECT = "*, category:categories!inner(id, slug, name, size_label, badge, weight_kg, box)";

function parseRows<T extends z.ZodTypeAny>(schema: T, rows: unknown, label: string): z.infer<T>[] {
  const parsed = z.array(schema).safeParse(rows ?? []);
  if (!parsed.success) throw new Error(`${label}: unexpected row shape: ${parsed.error.message}`);
  return parsed.data;
}

export async function getActiveCategories(): Promise<CategoryRow[]> {
  const db = createPublicClient(CATALOG_REVALIDATE);
  if (!db) return [];

  const { data, error } = await db
    .from("categories")
    .select("*")
    .eq("is_active", true)
    .order("sort_order");
  if (error) throw new Error(`getActiveCategories: ${error.message}`);
  return parseRows(categoryRowSchema, data, "categories");
}

export async function getActiveProducts(): Promise<ProductWithCategory[]> {
  const db = createPublicClient(CATALOG_REVALIDATE);
  if (!db) return [];

  const { data, error } = await db
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("is_active", true)
    .order("sort_order");
  if (error) throw new Error(`getActiveProducts: ${error.message}`);
  return parseRows(productWithCategorySchema, data, "products");
}

export async function getHomepageSections(): Promise<HomepageSectionRow[]> {
  const db = createPublicClient(CATALOG_REVALIDATE);
  if (!db) return [];

  const { data, error } = await db
    .from("homepage_sections")
    .select("*")
    .eq("is_active", true)
    .order("sort_order");
  if (error) throw new Error(`getHomepageSections: ${error.message}`);
  return parseRows(homepageSectionRowSchema, data, "homepage_sections");
}
