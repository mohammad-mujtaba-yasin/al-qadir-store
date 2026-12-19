import { z } from "zod";
import { CATALOG_REVALIDATE } from "@/lib/catalog-server";
import { sectionSchema, type PageSection } from "@/lib/page-sections";
import { createPublicClient } from "@/lib/supabase/client";

// Backend. CMS pages (the pages table, e.g. "about-us") for public pages: anon client, no cookies, cached
// 1 hour and refreshed at once by admin saves. content_json.sections is the editable list of blocks:
// [{ key, heading, body }]. Inactive or missing pages come back null (the page shows its fallback).

export { sectionSchema, type PageSection };
export type CmsPage = { slug: string; title: string; intro: string | null; sections: PageSection[] };

const rowSchema = z.object({
  slug: z.string(),
  title: z.string(),
  content: z.string().nullable(),
  content_json: z.object({ sections: z.array(sectionSchema).optional() }).passthrough(),
});

export async function getPage(slug: string): Promise<CmsPage | null> {
  const db = createPublicClient(CATALOG_REVALIDATE);
  if (!db) return null;
  const { data, error } = await db
    .from("pages")
    .select("slug, title, content, content_json")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();
  if (error) {
    console.error("getPage", error.message);
    return null;
  }
  const row = rowSchema.safeParse(data);
  if (!row.success) return null;
  return {
    slug: row.data.slug,
    title: row.data.title,
    intro: row.data.content,
    sections: row.data.content_json.sections ?? [],
  };
}
