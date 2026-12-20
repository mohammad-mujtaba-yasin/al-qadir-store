import { z } from "zod";
import { CATALOG_REVALIDATE } from "@/lib/catalog-server";
import { DEFAULT_FEES, toRupees, type Fees } from "@/lib/fees";
import { DEFAULT_PHONE, DEFAULT_PREFILL, DEFAULT_WHATSAPP, toIndianDigits, type Contact, type SiteData } from "@/lib/links";
import { getShop } from "@/lib/shop";
import { createPublicClient } from "@/lib/supabase/client";

// Site-wide data for the header, footer, WhatsApp button and cart fees.
// Anon client, no cookies, cached 1 hour, so every public page stays static.
// Any failure falls back to safe defaults: the layout must never break a page.

const settingRows = z.array(z.object({ key: z.string(), value: z.string() }));

const FALLBACK_CONTACT: Contact = { phone: DEFAULT_PHONE, whatsapp: DEFAULT_WHATSAPP, prefill: DEFAULT_PREFILL };

/** Settings value, else server env (FREE_SHIPPING_THRESHOLD / SHIPPING_FEE / COD_FEE), else the default. */
const fee = (values: Map<string, string>, key: string, envName: string, fallback: number) =>
  toRupees(values.get(key)) ?? toRupees(process.env[envName]) ?? fallback;

async function getSettings(): Promise<{ contact: Contact; fees: Fees }> {
  const fallback = toIndianDigits(process.env.NEXT_PUBLIC_SUPPORT_PHONE) ?? DEFAULT_PHONE;
  const values = new Map<string, string>();
  const db = createPublicClient(CATALOG_REVALIDATE);
  if (db) {
    const { data, error } = await db
      .from("settings")
      .select("key, value")
      .in("key", ["support_phone", "whatsapp_number", "whatsapp_prefill", "free_shipping_threshold", "shipping_fee", "cod_fee"]);
    if (error) console.error("site settings", error.message);
    const rows = settingRows.safeParse(data ?? []);
    if (rows.success) rows.data.forEach((row) => values.set(row.key, row.value));
  }
  return {
    contact: {
      phone: toIndianDigits(values.get("support_phone")) ?? fallback,
      whatsapp: toIndianDigits(values.get("whatsapp_number")) ?? DEFAULT_WHATSAPP,
      prefill: values.get("whatsapp_prefill")?.trim() || DEFAULT_PREFILL,
    },
    fees: {
      freeShippingThreshold: fee(values, "free_shipping_threshold", "FREE_SHIPPING_THRESHOLD", DEFAULT_FEES.freeShippingThreshold),
      shippingFee: fee(values, "shipping_fee", "SHIPPING_FEE", DEFAULT_FEES.shippingFee),
      codFee: fee(values, "cod_fee", "COD_FEE", DEFAULT_FEES.codFee),
    },
  };
}

/** Fees alone, for API routes (same cached settings read). */
export async function getFees(): Promise<Fees> {
  return (await getSettings().catch(() => ({ fees: DEFAULT_FEES }))).fees;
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
  const [settings, nav] = await Promise.all([
    getSettings().catch((error) => {
      console.error("getSettings", error);
      return { contact: FALLBACK_CONTACT, fees: DEFAULT_FEES };
    }),
    getNav().catch((error) => {
      console.error("getNav", error);
      return { categories: [], notes: [] };
    }),
  ]);
  return { ...settings, ...nav };
}
