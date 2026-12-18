import type { NextRequest } from "next/server";
import { dbError, fail, firstIssue, forbidden, isAdminRequest, json, revalidateCatalog } from "@/lib/admin-api";
import { categoryCopies, listProductsAdmin, productInputSchema } from "@/lib/admin-products";
import { createServiceClient } from "@/lib/supabase/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET  /api/admin/products -> { ok, products[], categories[] } every product (hidden too) + category picker
// POST /api/admin/products { name, slug, category_id, price, mrp, ... } -> { ok, id }
export async function GET(request: NextRequest) {
  if (!(await isAdminRequest(request))) return forbidden();
  try {
    return json({ ok: true, ...(await listProductsAdmin(createServiceClient())) });
  } catch (error) {
    console.error("api/admin/products GET", error);
    return fail("Could not load products.", 500);
  }
}

export async function POST(request: NextRequest) {
  if (!(await isAdminRequest(request))) return forbidden();
  const input = productInputSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return fail(firstIssue(input.error));

  const db = createServiceClient();
  try {
    const copies = await categoryCopies(db, input.data.category_id);
    if (!copies) return fail("Unknown category", 404);
    const { data, error } = await db.from("products").insert({ ...input.data, ...copies }).select("id").single();
    if (error) return dbError("api/admin/products POST", error);
    revalidateCatalog();
    return json({ ok: true, id: data.id }, 201);
  } catch (error) {
    console.error("api/admin/products POST", error);
    return fail("Could not save. Please try again.", 500);
  }
}
