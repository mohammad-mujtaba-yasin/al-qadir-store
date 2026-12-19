import { randomUUID } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import sharp from "sharp";

// Backend, used by app/api/admin/**/image routes and app/api/reviews (Node runtime), service client passed in.
// Every upload: JPG/PNG/WebP/AVIF under 2 MB -> WebP, max 1200 px wide -> <uuid>.webp in a public bucket.

export type ImageBucket = "categories" | "products" | "banners" | "reviews";

const MAX_BYTES = 2 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

/** Reads the "file" field and re-encodes it. Returns a short message for the admin on any problem. */
export async function readImage(request: Request): Promise<{ webp: Buffer } | { error: string }> {
  const file = (await request.formData().catch(() => null))?.get("file");
  if (!(file instanceof File)) return { error: "Choose an image." };
  if (!TYPES.includes(file.type)) return { error: "Use a JPG, PNG, WebP or AVIF photo." };
  if (file.size > MAX_BYTES) return { error: "Image must be under 2 MB." };
  try {
    const webp = await sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 40_000_000 })
      .rotate()
      .resize({ width: 1200, withoutEnlargement: true })
      .webp({ quality: 78 })
      .toBuffer();
    return { webp };
  } catch {
    return { error: "That file is not a readable image." };
  }
}

/** Uploads to <bucket>/<uuid>.webp. Returns the public URL and the object path (for cleanup). */
export async function storeImage(db: SupabaseClient, bucket: ImageBucket, webp: Buffer) {
  const path = `${randomUUID()}.webp`;
  const { error } = await db.storage.from(bucket).upload(path, webp, { contentType: "image/webp" });
  if (error) {
    console.error(`${bucket} image upload`, error.message);
    return null;
  }
  return { path, url: db.storage.from(bucket).getPublicUrl(path).data.publicUrl };
}

/** ".../storage/v1/object/public/<bucket>/abc.webp" -> "abc.webp"; null for any URL outside that bucket. */
export function bucketPath(bucket: ImageBucket, url: string | null): string | null {
  const marker = `/storage/v1/object/public/${bucket}/`;
  const at = url?.indexOf(marker) ?? -1;
  return url && at >= 0 ? url.slice(at + marker.length) : null;
}

/** Best-effort delete of our own files; URLs from elsewhere are ignored. */
export async function removeImages(db: SupabaseClient, bucket: ImageBucket, urls: (string | null)[]) {
  const paths = urls.map((url) => bucketPath(bucket, url)).filter((path): path is string => !!path);
  if (paths.length > 0) await db.storage.from(bucket).remove(paths);
}
