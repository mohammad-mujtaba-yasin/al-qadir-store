import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { optionalInput } from "@/lib/admin-categories";
import { linkSchema, storageImageSchema } from "@/lib/homepage-payload";
import { homepageSectionRowSchema } from "@/lib/types-db";

// Admin homepage: edit rules (shared by the form and the API) and the service-role list query.
// Sections are the seeded homepage_sections rows: admin edits, hides and reorders them; it does not create
// new types (each type needs its own component). Payload is checked per type in lib/homepage-payload.ts.

export const sectionKeySchema = z.string().regex(/^[a-z0-9_-]{1,40}$/, "Unknown section");

export const sectionPatchSchema = z
  .object({
    title: optionalInput(80),
    subtitle: optionalInput(200),
    link_url: z
      .union([linkSchema, z.literal("")])
      .optional()
      .transform((value) => (value === "" ? null : value)),
    image_url: storageImageSchema.nullable().optional(),
    is_active: z.boolean(),
    sort_order: z.coerce.number().int().min(0).max(999),
    payload: z.record(z.unknown()),
  })
  .partial();

export type AdminSection = z.infer<typeof homepageSectionRowSchema>;

/** Every section, active or not, in sort_order. */
export async function listSectionsAdmin(db: SupabaseClient): Promise<AdminSection[]> {
  const { data, error } = await db.from("homepage_sections").select("*").order("sort_order").order("key");
  if (error) throw new Error(`listSectionsAdmin: ${error.message}`);
  return z.array(homepageSectionRowSchema).parse(data ?? []);
}
