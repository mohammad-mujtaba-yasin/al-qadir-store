import type { NextRequest } from "next/server";
import { dbError, fail, firstIssue, forbidden, isAdminRequest, json, revalidateCatalog } from "@/lib/admin-api";
import { categoryInputSchema, listCategoriesAdmin } from "@/lib/admin-categories";
import { createServiceClient } from "@/lib/supabase/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET  /api/admin/categories -> { ok, categories[] } every category (inactive too) with its products
// POST /api/admin/categories { name, slug, ... } -> { ok, id } creates a category
export async function GET() {
  if (!(await isAdminRequest())) return forbidden();
  try {
    return json({ ok: true, categories: await listCategoriesAdmin(createServiceClient()) });
  } catch (error) {
    console.error("api/admin/categories GET", error);
    return fail("Could not load categories.", 500);
  }
}

export async function POST(request: NextRequest) {
  if (!(await isAdminRequest(request))) return forbidden();
  const input = categoryInputSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return fail(firstIssue(input.error));

  const { data, error } = await createServiceClient().from("categories").insert(input.data).select("id").single();
  if (error) return dbError("api/admin/categories POST", error);

  revalidateCatalog();
  return json({ ok: true, id: data.id }, 201);
}
