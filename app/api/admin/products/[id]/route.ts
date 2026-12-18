import type { NextRequest } from "next/server";
import { dbError, fail, firstIssue, forbidden, isAdminRequest, json, revalidateCatalog } from "@/lib/admin-api";
import { idSchema } from "@/lib/admin-categories";
import { categoryCopies, productPatchSchema } from "@/lib/admin-products";
import { removeImages } from "@/lib/image-upload";
import { createServiceClient } from "@/lib/supabase/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

// PATCH  /api/admin/products/:id { any field } -> edit, hide/show, stock, price, flags, sort_order,
//        move (category_id), photo order/removal (images: a reordered subset of the current list).
// DELETE /api/admin/products/:id -> removes the product, its photos and its reviews (hide keeps them).
export async function PATCH(request: NextRequest, { params }: Context) {
  if (!(await isAdminRequest(request))) return forbidden();
  const id = idSchema.safeParse((await params).id);
  const input = productPatchSchema.safeParse(await request.json().catch(() => null));
  if (!id.success) return fail("Unknown product", 404);
  if (!input.success) return fail(firstIssue(input.error));
  if (Object.keys(input.data).length === 0) return fail("Nothing to change");

  const db = createServiceClient();
  const current = await db.from("products").select("images, price, mrp").eq("id", id.data).maybeSingle();
  if (current.error) return dbError("product lookup", current.error);
  if (!current.data) return fail("Unknown product", 404);

  const before: string[] = current.data.images ?? [];
  const { images } = input.data;
  if (images && images.some((url) => !before.includes(url))) return fail("Add new photos with the Photo button.");
  if (images && new Set(images).size !== images.length) return fail("A photo is listed twice.");
  const price = input.data.price ?? current.data.price;
  if ((input.data.mrp ?? current.data.mrp) < price) return fail("MRP must be at least the price.");

  let copies = {};
  if (input.data.category_id) {
    const found = await categoryCopies(db, input.data.category_id).catch(() => null);
    if (!found) return fail("Unknown category", 404);
    copies = found;
  }

  const { error } = await db.from("products").update({ ...input.data, ...copies }).eq("id", id.data);
  if (error) return dbError("api/admin/products PATCH", error);

  if (images) await removeImages(db, "products", before.filter((url) => !images.includes(url)));
  revalidateCatalog();
  return json({ ok: true });
}

export async function DELETE(request: NextRequest, { params }: Context) {
  if (!(await isAdminRequest(request))) return forbidden();
  const id = idSchema.safeParse((await params).id);
  if (!id.success) return fail("Unknown product", 404);

  const db = createServiceClient();
  const { data, error } = await db.from("products").delete().eq("id", id.data).select("images");
  if (error) return dbError("api/admin/products DELETE", error, "This product is still linked. Hide it instead.");
  if (!data?.length) return fail("Unknown product", 404);

  await removeImages(db, "products", data[0].images ?? []);
  revalidateCatalog();
  return json({ ok: true });
}
