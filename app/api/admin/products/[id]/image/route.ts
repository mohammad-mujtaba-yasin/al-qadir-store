import type { NextRequest } from "next/server";
import { dbError, fail, forbidden, isAdminRequest, json, revalidateCatalog } from "@/lib/admin-api";
import { idSchema } from "@/lib/admin-categories";
import { readImage, removeImages, storeImage } from "@/lib/image-upload";
import { createServiceClient } from "@/lib/supabase/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_PHOTOS = 8;

type Context = { params: Promise<{ id: string }> };

// POST /api/admin/products/:id/image (multipart "file") -> { ok, images[] }
// JPG/PNG/WebP/AVIF under 2MB -> WebP max 1200px as <uuid>.webp in the products bucket, added to the end
// of products.images. Reorder or remove photos with PATCH /api/admin/products/:id { images }.
export async function POST(request: NextRequest, { params }: Context) {
  if (!(await isAdminRequest(request))) return forbidden();
  const id = idSchema.safeParse((await params).id);
  if (!id.success) return fail("Unknown product", 404);

  const image = await readImage(request);
  if ("error" in image) return fail(image.error);

  const db = createServiceClient();
  const current = await db.from("products").select("images").eq("id", id.data).maybeSingle();
  if (current.error) return dbError("product image lookup", current.error);
  if (!current.data) return fail("Unknown product", 404);
  const images: string[] = current.data.images ?? [];
  if (images.length >= MAX_PHOTOS) return fail(`At most ${MAX_PHOTOS} photos. Remove one first.`);

  const stored = await storeImage(db, "products", image.webp);
  if (!stored) return fail("Upload failed. Please try again.", 500);

  const next = [...images, stored.url];
  const saved = await db.from("products").update({ images: next }).eq("id", id.data);
  if (saved.error) {
    await removeImages(db, "products", [stored.url]);
    return dbError("product image save", saved.error);
  }

  revalidateCatalog();
  return json({ ok: true, images: next });
}
