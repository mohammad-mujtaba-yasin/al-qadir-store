import { z } from "zod";
import { CATALOG_REVALIDATE, getActiveCategories, getActiveProducts } from "@/lib/catalog-server";
import { DEFAULT_PHONE, DEFAULT_PREFILL, toIndianDigits, type Contact, type SiteData } from "@/lib/links";
import { createPublicClient } from "@/lib/supabase/client";

// Site-wide data for the header, footer and WhatsApp button.
// Anon client, no cookies, cached 1 hour, so every public page stays static.
// Any failure falls back to safe defaults: the layout must never break a page.

const settingRows = z.array(z.object({ key: z.string(), value: z.string() }));

async function getContact(): Promise<Contact> {
  const fallback = toIndianDigits(process.env.NEXT_PUBLIC_SUPPORT_PHONE) ?? DEFAULT_PHONE;
  const values = new Map<string, string>();
  const db = createPublicClient(CATALOG_REVALIDATE);
  if (db) {
    const { data, error } = await db
      .from("settings")
      .select("key, value")
      .in("key", ["support_phone", "whatsapp_number", "whatsapp_prefill"]);
    if (error) console.error("site settings", error.message);
    const rows = settingRows.safeParse(data ?? []);
    if (rows.success) rows.data.forEach((row) => values.set(row.key, row.value));
  }
  return {
    phone: toIndianDigits(values.get("support_phone")) ?? fallback,
    whatsapp: toIndianDigits(values.get("whatsapp_number")) ?? fallback,
    prefill: values.get("whatsapp_prefill")?.trim() || DEFAULT_PREFILL,
  };
}

/** Active categories with the scent families sold in each, plus every family for "Shop by Notes". */
async function getNav(): Promise<Pick<SiteData, "categories" | "notes">> {
  const [categories, products] = await Promise.all([getActiveCategories(), getActiveProducts()]);
  const familiesOf = (categoryId: string) =>
    Array.from(new Set(products.filter((p) => p.category_id === categoryId).flatMap((p) => p.family ?? [])));

  return {
    categories: categories.map(({ id, slug, name, size_label, badge }) => ({
      slug,
      name,
      size_label,
      badge,
      families: familiesOf(id),
    })),
    notes: Array.from(new Set(products.flatMap((p) => p.family ?? []))).sort(),
  };
}

export async function getSiteData(): Promise<SiteData> {
  const [contact, nav] = await Promise.all([
    getContact().catch((error) => {
      console.error("getContact", error);
      return { phone: DEFAULT_PHONE, whatsapp: DEFAULT_PHONE, prefill: DEFAULT_PREFILL };
    }),
    getNav().catch((error) => {
      console.error("getNav", error);
      return { categories: [], notes: [] };
    }),
  ]);
  return { contact, ...nav };
}
