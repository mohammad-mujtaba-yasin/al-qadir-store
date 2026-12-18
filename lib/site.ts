import { z } from "zod";
import { CATALOG_REVALIDATE } from "@/lib/catalog-server";
import { DEFAULT_PHONE, DEFAULT_PREFILL, toIndianDigits, type Contact, type SiteData } from "@/lib/links";
import { getShop } from "@/lib/shop";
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

/** Header and footer links: the same active categories and scent families as /shop (lib/shop.ts). */
async function getNav(): Promise<Pick<SiteData, "categories" | "notes">> {
  const { categories, notes } = await getShop();
  return {
    categories: categories.map(({ slug, name, size_label, badge, families }) => ({ slug, name, size_label, badge, families })),
    notes,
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
