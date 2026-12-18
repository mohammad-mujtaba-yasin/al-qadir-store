import type { NextRequest } from "next/server";
import { dbError, fail, firstIssue, forbidden, isAdminRequest, json, revalidateCatalog } from "@/lib/admin-api";
import { idSchema, moveProductSchema } from "@/lib/admin-categories";
import { createServiceClient } from "@/lib/supabase/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

// PATCH /api/admin/products/:id { category_id } -> moves a product to another category.
// Size, badge and shipping are read from the category, so nothing else on the product changes.
export async function PATCH(request: NextRequest, { params }: Context) {
  if (!(await isAdminRequest(request))) return forbidden();
  const id = idSchema.safeParse((await params).id);
  const input = moveProductSchema.safeParse(await request.json().catch(() => null));
  if (!id.success) return fail("Unknown product", 404);
  if (!input.success) return fail(firstIssue(input.error));

  const db = createServiceClient();
  const target = await db.from("categories").select("id").eq("id", input.data.category_id).maybeSingle();
  if (target.error) return dbError("move product lookup", target.error);
  if (!target.data) return fail("Unknown category", 404);

  const { data, error } = await db.from("products").update(input.data).eq("id", id.data).select("id");
  if (error) return dbError("api/admin/products PATCH", error);
  if (!data?.length) return fail("Unknown product", 404);

  revalidateCatalog();
  return json({ ok: true });
}
