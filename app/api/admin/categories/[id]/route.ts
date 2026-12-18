import type { NextRequest } from "next/server";
import { dbError, fail, firstIssue, forbidden, isAdminRequest, json, revalidateCatalog } from "@/lib/admin-api";
import { categoryPatchSchema, idSchema } from "@/lib/admin-categories";
import { categoryCopies } from "@/lib/admin-products";
import { removeImages } from "@/lib/image-upload";
import { createServiceClient } from "@/lib/supabase/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

// PATCH  /api/admin/categories/:id { any field } -> edit, show/hide (is_active) or reorder (sort_order)
// DELETE /api/admin/categories/:id -> only when it has no products (409 otherwise)
export async function PATCH(request: NextRequest, { params }: Context) {
  if (!(await isAdminRequest(request))) return forbidden();
  const id = idSchema.safeParse((await params).id);
  const input = categoryPatchSchema.safeParse(await request.json().catch(() => null));
  if (!id.success) return fail("Unknown category", 404);
  if (!input.success) return fail(firstIssue(input.error));
  if (Object.keys(input.data).length === 0) return fail("Nothing to change");

  const db = createServiceClient();
  const { data, error } = await db.from("categories").update(input.data).eq("id", id.data).select("id");
  if (error) return dbError("api/admin/categories PATCH", error);
  if (!data?.length) return fail("Unknown category", 404);

  // Keep the products' copies of size, badge, weight and box in step (shipping reads them later).
  const copied = ["size_label", "badge", "weight_kg", "box"].some((key) => key in input.data);
  const copies = copied ? await categoryCopies(db, id.data).catch(() => null) : null;
  if (copies) {
    const synced = await db.from("products").update(copies).eq("category_id", id.data);
    if (synced.error) console.error("category copies", synced.error.message);
  }

  revalidateCatalog();
  return json({ ok: true });
}

export async function DELETE(request: NextRequest, { params }: Context) {
  if (!(await isAdminRequest(request))) return forbidden();
  const id = idSchema.safeParse((await params).id);
  if (!id.success) return fail("Unknown category", 404);

  const db = createServiceClient();
  const products = await db.from("products").select("id", { count: "exact", head: true }).eq("category_id", id.data);
  if (products.error) return dbError("api/admin/categories DELETE count", products.error);
  if ((products.count ?? 0) > 0) return fail("Move the products in this category first.", 409);

  const { data, error } = await db.from("categories").delete().eq("id", id.data).select("image_url");
  if (error) return dbError("api/admin/categories DELETE", error);
  if (!data?.length) return fail("Unknown category", 404);

  await removeImages(db, "categories", [data[0].image_url ?? null]);

  revalidateCatalog();
  return json({ ok: true });
}
