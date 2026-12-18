import type { NextRequest } from "next/server";
import { dbError, fail, firstIssue, forbidden, isAdminRequest, json, revalidateCatalog } from "@/lib/admin-api";
import { sectionKeySchema, sectionPatchSchema } from "@/lib/admin-homepage";
import { isSectionType, payloadSchemas } from "@/lib/homepage-payload";
import { removeImages } from "@/lib/image-upload";
import { createServiceClient } from "@/lib/supabase/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = { params: Promise<{ key: string }> };

/** Every image a section points at: its own image_url plus banner items. */
function imagesOf(imageUrl: string | null, payload: unknown): string[] {
  const items = (payload as { items?: { image_url?: unknown }[] } | null)?.items ?? [];
  const fromItems = Array.isArray(items) ? items.map((item) => item?.image_url).filter((u): u is string => typeof u === "string") : [];
  return [...(imageUrl ? [imageUrl] : []), ...fromItems];
}

// PATCH /api/admin/homepage/:key { title?, subtitle?, link_url?, image_url?, is_active?, sort_order?, payload? }
// payload is checked against the rules for this section's type. Banner photos dropped by the edit are
// deleted from the banners bucket (only files in that bucket; outside URLs are left alone).
export async function PATCH(request: NextRequest, { params }: Context) {
  if (!(await isAdminRequest(request))) return forbidden();
  const key = sectionKeySchema.safeParse((await params).key);
  const input = sectionPatchSchema.safeParse(await request.json().catch(() => null));
  if (!key.success) return fail("Unknown section", 404);
  if (!input.success) return fail(firstIssue(input.error));
  if (Object.keys(input.data).length === 0) return fail("Nothing to change");

  const db = createServiceClient();
  const current = await db.from("homepage_sections").select("type, image_url, payload").eq("key", key.data).maybeSingle();
  if (current.error) return dbError("homepage lookup", current.error);
  if (!current.data) return fail("Unknown section", 404);

  const update = { ...input.data };
  if (update.payload !== undefined) {
    if (!isSectionType(current.data.type)) return fail("This section type has no settings.");
    const payload = payloadSchemas[current.data.type].safeParse(update.payload);
    if (!payload.success) return fail(`Settings: ${firstIssue(payload.error)}`);
    update.payload = payload.data;
  }

  const { error } = await db.from("homepage_sections").update(update).eq("key", key.data);
  if (error) return dbError("api/admin/homepage PATCH", error);

  const before = imagesOf(current.data.image_url, current.data.payload);
  const after = imagesOf(
    update.image_url !== undefined ? update.image_url : current.data.image_url,
    update.payload ?? current.data.payload,
  );
  await removeImages(db, "banners", before.filter((url) => !after.includes(url)));

  revalidateCatalog();
  return json({ ok: true });
}
