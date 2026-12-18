import type { NextRequest } from "next/server";
import { dbError, fail, forbidden, isAdminRequest, json, revalidateCatalog } from "@/lib/admin-api";
import { sectionKeySchema } from "@/lib/admin-homepage";
import { parsePayload } from "@/lib/homepage-payload";
import { readImage, removeImages, storeImage } from "@/lib/image-upload";
import { createServiceClient } from "@/lib/supabase/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BANNERS = 6;

type Context = { params: Promise<{ key: string }> };

// POST /api/admin/homepage/:key/image (multipart "file") -> { ok, image_url }
// JPG/PNG/WebP/AVIF under 2MB -> WebP max 1200px as <uuid>.webp in the banners bucket.
// A "banners" section gets the photo added as a new banner; any other section gets it as its image_url
// (the old one is deleted). A failed save removes the new file again.
export async function POST(request: NextRequest, { params }: Context) {
  if (!(await isAdminRequest(request))) return forbidden();
  const key = sectionKeySchema.safeParse((await params).key);
  if (!key.success) return fail("Unknown section", 404);

  const image = await readImage(request);
  if ("error" in image) return fail(image.error);

  const db = createServiceClient();
  const current = await db.from("homepage_sections").select("type, image_url, payload").eq("key", key.data).maybeSingle();
  if (current.error) return dbError("homepage image lookup", current.error);
  if (!current.data) return fail("Unknown section", 404);

  const isBanners = current.data.type === "banners";
  const parsed = isBanners ? parsePayload("banners", current.data.payload) : null;
  if (isBanners && !parsed) return fail("The banner settings need fixing in Edit before adding a photo.", 409);
  const items = parsed?.items ?? [];
  if (isBanners && items.length >= MAX_BANNERS) return fail(`At most ${MAX_BANNERS} banners. Remove one first.`);

  const stored = await storeImage(db, "banners", image.webp);
  if (!stored) return fail("Upload failed. Please try again.", 500);

  const update = isBanners
    ? { payload: { items: [...items, { image_url: stored.url }] } }
    : { image_url: stored.url };
  const saved = await db.from("homepage_sections").update(update).eq("key", key.data);
  if (saved.error) {
    await removeImages(db, "banners", [stored.url]);
    return dbError("homepage image save", saved.error);
  }

  if (!isBanners) await removeImages(db, "banners", [current.data.image_url ?? null]);
  revalidateCatalog();
  return json({ ok: true, image_url: stored.url });
}
