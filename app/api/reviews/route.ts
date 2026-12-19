import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { readImage, removeImages, storeImage } from "@/lib/image-upload";
import { allow } from "@/lib/rate-limit";
import { createServiceClient } from "@/lib/supabase/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const fieldsSchema = z.object({
  product_id: z.string().uuid(),
  rating: z.coerce.number().int().min(1, "Choose 1 to 5 stars").max(5),
  title: z.string().trim().max(120).optional().transform((v) => v || null),
  comment: z.string().trim().max(2000).optional().transform((v) => v || null),
});

const fail = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });

// POST /api/reviews (multipart: product_id, rating 1-5, title?, comment?, file? photo)
// Signed-in customers only. Saved with is_approved = false: nothing shows on the site until an admin
// approves it. When the customer has a confirmed order with this product, the review is linked to it
// ("Verified buyer"). Photo: JPG/PNG/WebP/AVIF under 2MB -> WebP <=1200px in the reviews bucket.
export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) return fail("Please sign in to write a review.", 401);
  if (!(await allow(createServiceClient(), `review:${session.user.id}`, 5))) return fail("Too many reviews at once. Try again in a minute.", 429);

  const form = await request.clone().formData().catch(() => null);
  const fields = fieldsSchema.safeParse(Object.fromEntries(form ?? []));
  if (!fields.success) return fail(fields.error.issues[0]?.message ?? "Check the review");

  const db = createServiceClient();
  const product = await db.from("products").select("id").eq("id", fields.data.product_id).eq("is_active", true).maybeSingle();
  if (!product.data) return fail("Unknown product", 404);

  const bought = await db
    .from("order_items")
    .select("order_id, orders!inner(user_id, confirmed_at)")
    .eq("product_id", fields.data.product_id)
    .eq("orders.user_id", session.user.id)
    .not("orders.confirmed_at", "is", null)
    .limit(1);
  const orderId = (bought.data?.[0] as { order_id?: string } | undefined)?.order_id ?? null;

  let imageUrl: string | null = null;
  const file = form?.get("file");
  if (file instanceof File && file.size > 0) {
    const image = await readImage(request);
    if ("error" in image) return fail(image.error);
    const stored = await storeImage(db, "reviews", image.webp);
    if (!stored) return fail("Photo upload failed. Please try again.", 500);
    imageUrl = stored.url;
  }

  const { error } = await db.from("reviews").insert({
    ...fields.data,
    user_id: session.user.id,
    order_id: orderId,
    image_url: imageUrl,
    is_approved: false,
  });
  if (error) {
    await removeImages(db, "reviews", [imageUrl]);
    console.error("api/reviews", error.message);
    return fail("Could not save the review. Please try again.", 500);
  }
  return NextResponse.json({ ok: true, message: "Thank you. Your review will appear after a quick check." }, { status: 201 });
}
