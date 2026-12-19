import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { sectionSchema } from "@/lib/page-sections";

// Admin settings + pages: edit rules (shared by the admin forms and the API) and service-role reads.
// Only app/api/admin/{settings,pages}/** call the queries, after the 403 check. zod 3.23.8 API only.
// Settings are a fixed list of keys (no new keys from the browser); each has its own rule.

const rupees = z.coerce.number().int().min(0).max(100000).transform(String);

export const SETTING_RULES = {
  support_phone: z.string().trim().regex(/^(91)?[6-9]\d{9}$/, "10 digit mobile, optionally with 91"),
  whatsapp_number: z.string().trim().regex(/^(91)?[6-9]\d{9}$/, "10 digit mobile, optionally with 91"),
  whatsapp_prefill: z.string().trim().min(3).max(200),
  free_shipping_threshold: rupees,
  shipping_fee: rupees,
  cod_fee: rupees,
  pickup_pincode: z.string().trim().regex(/^[1-9]\d{5}$/, "6 digit pincode"),
  pickup_id: z.string().trim().min(1).max(60),
  channel: z.string().trim().min(1).max(60),
} as const;
export type SettingKey = keyof typeof SETTING_RULES;
export const SETTING_KEYS = Object.keys(SETTING_RULES) as SettingKey[];

/** { key: value, ... } with known keys only; every value checked by its own rule. */
export const settingsPatchSchema = z
  .object(SETTING_RULES)
  .partial()
  .strict()
  .refine((v) => Object.keys(v).length > 0, "Nothing to change");

export async function listSettingsAdmin(db: SupabaseClient): Promise<Record<string, string>> {
  const { data, error } = await db.from("settings").select("key, value").in("key", SETTING_KEYS);
  if (error) throw new Error(`listSettingsAdmin: ${error.message}`);
  return Object.fromEntries((data ?? []).map((row) => [String(row.key), String(row.value)]));
}

export const pageSlugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(60);
export const pagePatchSchema = z
  .object({
    title: z.string().trim().min(2).max(120),
    content: z.string().trim().max(2000).transform((v) => v || null),
    sections: z.array(sectionSchema).max(12),
    is_active: z.boolean(),
  })
  .partial();

export type AdminPage = { slug: string; title: string; content: string | null; sections: z.infer<typeof sectionSchema>[]; is_active: boolean };

export async function listPagesAdmin(db: SupabaseClient): Promise<AdminPage[]> {
  const { data, error } = await db.from("pages").select("slug, title, content, content_json, is_active").order("slug");
  if (error) throw new Error(`listPagesAdmin: ${error.message}`);
  return (data ?? []).map((row) => {
    const sections = z.array(sectionSchema).safeParse((row.content_json as { sections?: unknown } | null)?.sections ?? []);
    return {
      slug: String(row.slug),
      title: String(row.title),
      content: (row.content as string | null) ?? null,
      sections: sections.success ? sections.data : [],
      is_active: Boolean(row.is_active),
    };
  });
}
