import type { NextRequest } from "next/server";
import { dbError, fail, forbidden, isAdminRequest, json, revalidateCatalog } from "@/lib/admin-api";
import { idSchema } from "@/lib/admin-categories";
import { readImage, removeImages, storeImage } from "@/lib/image-upload";
import { createServiceClient } from "@/lib/supabase/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

// POST /api/admin/categories/:id/image (multipart "file") -> { ok, image_url }
// JPG/PNG/WebP/AVIF under 2MB, re-encoded to WebP (max 1200px wide) as <uuid>.webp in the categories bucket.
export async function POST(request: NextRequest, { params }: Context) {
  if (!(await isAdminRequest(request))) return forbidden();
  const id = idSchema.safeParse((await params).id);
  if (!id.success) return fail("Unknown category", 404);

  const image = await readImage(request);
  if ("error" in image) return fail(image.error);

  const db = createServiceClient();
  const current = await db.from("categories").select("image_url").eq("id", id.data).maybeSingle();
  if (current.error) return dbError("category image lookup", current.error);
  if (!current.data) return fail("Unknown category", 404);

  const stored = await storeImage(db, "categories", image.webp);
  if (!stored) return fail("Upload failed. Please try again.", 500);

  const saved = await db.from("categories").update({ image_url: stored.url }).eq("id", id.data);
  if (saved.error) {
    await removeImages(db, "categories", [stored.url]);
    return dbError("category image save", saved.error);
  }

  await removeImages(db, "categories", [current.data.image_url ?? null]);
  revalidateCatalog();
  return json({ ok: true, image_url: stored.url });
}
