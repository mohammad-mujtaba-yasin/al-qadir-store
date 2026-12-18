import { z } from "zod";

// homepage_sections.payload rules, one per section `type`. Pure zod (no server imports): the admin form
// validates with these before saving, the API validates again, and lib/homepage.ts reads with them.
// A row whose payload does not match is skipped on the site, never crashes it. zod 3.23.8 API only.

/** Same-site path (/shop/attar) or a full https link. Anything else is refused. */
export const linkSchema = z
  .string()
  .trim()
  .max(300)
  .regex(/^(\/(?![/\\])\S*|https:\/\/\S+)$/, "Use a site path like /shop or a full https:// link");

/** Only photos in our own Supabase storage: next/image is allowed to load nothing else (next.config.js). */
export const storageImageSchema = z
  .string()
  .trim()
  .regex(/^https:\/\/[a-z0-9-]+\.supabase\.co\/storage\/v1\/object\/public\/\S+$/, "Use Add photo (our own storage only)");

const slugList = z.array(z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)).max(12);

export const payloadSchemas = {
  hero: z.object({
    featured_slug: z.string().optional(),
    cta_label: z.string().trim().max(30).optional(),
  }),
  product_rail: z.object({
    filter: z.enum(["is_bestseller", "is_new_arrival", "is_featured"]),
    limit: z.number().int().min(1).max(12).default(4),
  }),
  collections: z.object({ category_slugs: slugList.optional() }),
  category_grid: z.object({ source: z.literal("categories").optional() }),
  banners: z.object({
    items: z
      .array(
        z.object({
          image_url: storageImageSchema,
          title: z.string().trim().max(80).optional(),
          subtitle: z.string().trim().max(160).optional(),
          link_url: linkSchema.optional(),
        }),
      )
      .max(6)
      .default([]),
  }),
} as const;

export type SectionType = keyof typeof payloadSchemas;
export const SECTION_TYPES = Object.keys(payloadSchemas) as SectionType[];
export const isSectionType = (type: string): type is SectionType => type in payloadSchemas;

/** Parsed payload for a known type, or null (unknown type / bad payload). */
export function parsePayload<T extends SectionType>(type: T, payload: unknown): z.infer<(typeof payloadSchemas)[T]> | null {
  const parsed = payloadSchemas[type].safeParse(payload ?? {});
  return parsed.success ? (parsed.data as z.infer<(typeof payloadSchemas)[T]>) : null;
}
