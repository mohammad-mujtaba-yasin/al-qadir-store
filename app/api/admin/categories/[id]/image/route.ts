import { randomUUID } from "node:crypto";
import type { NextRequest } from "next/server";
import sharp from "sharp";
import { dbError, fail, forbidden, isAdminRequest, json, revalidateCatalog } from "@/lib/admin-api";
import { categoryImagePath, idSchema } from "@/lib/admin-categories";
import { createServiceClient } from "@/lib/supabase/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 2 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

type Context = { params: Promise<{ id: string }> };

// POST /api/admin/categories/:id/image (multipart "file") -> { ok, image_url }
// JPG/PNG/WebP/AVIF under 2MB, re-encoded to WebP (max 1200px wide) and saved as <uuid>.webp in the categories bucket.
export async function POST(request: NextRequest, { params }: Context) {
  if (!(await isAdminRequest(request))) return forbidden();
  const id = idSchema.safeParse((await params).id);
  if (!id.success) return fail("Unknown category", 404);

  const file = (await request.formData().catch(() => null))?.get("file");
  if (!(file instanceof File)) return fail("Choose an image.");
  if (!TYPES.includes(file.type)) return fail("Use a JPG, PNG, WebP or AVIF photo.");
  if (file.size > MAX_BYTES) return fail("Image must be under 2 MB.");

  let webp: Buffer;
  try {
    webp = await sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 40_000_000 })
      .rotate()
      .resize({ width: 1200, withoutEnlargement: true })
      .webp({ quality: 78 })
      .toBuffer();
  } catch {
    return fail("That file is not a readable image.");
  }

  const db = createServiceClient();
  const current = await db.from("categories").select("image_url").eq("id", id.data).maybeSingle();
  if (current.error) return dbError("category image lookup", current.error);
  if (!current.data) return fail("Unknown category", 404);

  const path = `${randomUUID()}.webp`;
  const upload = await db.storage.from("categories").upload(path, webp, { contentType: "image/webp" });
  if (upload.error) {
    console.error("category image upload", upload.error.message);
    return fail("Upload failed. Please try again.", 500);
  }

  const imageUrl = db.storage.from("categories").getPublicUrl(path).data.publicUrl;
  const saved = await db.from("categories").update({ image_url: imageUrl }).eq("id", id.data);
  if (saved.error) {
    await db.storage.from("categories").remove([path]);
    return dbError("category image save", saved.error);
  }

  const oldImage = categoryImagePath(current.data.image_url ?? null);
  if (oldImage) await db.storage.from("categories").remove([oldImage]);

  revalidateCatalog();
  return json({ ok: true, image_url: imageUrl });
}
