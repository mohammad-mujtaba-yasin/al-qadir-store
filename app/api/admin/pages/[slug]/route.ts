import type { NextRequest } from "next/server";
import { dbError, fail, firstIssue, forbidden, isAdminRequest, json, revalidateCatalog } from "@/lib/admin-api";
import { pagePatchSchema, pageSlugSchema } from "@/lib/admin-settings";
import { createServiceClient } from "@/lib/supabase/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = { params: Promise<{ slug: string }> };

// PATCH /api/admin/pages/:slug { title?, content?, sections?, is_active? } -> edits one CMS page.
// sections are stored in content_json.sections (other keys in content_json are kept as they are).
export async function PATCH(request: NextRequest, { params }: Context) {
  if (!(await isAdminRequest(request))) return forbidden();
  const slug = pageSlugSchema.safeParse((await params).slug);
  const input = pagePatchSchema.safeParse(await request.json().catch(() => null));
  if (!slug.success) return fail("Unknown page", 404);
  if (!input.success) return fail(firstIssue(input.error));
  if (Object.keys(input.data).length === 0) return fail("Nothing to change");

  const db = createServiceClient();
  const current = await db.from("pages").select("content_json").eq("slug", slug.data).maybeSingle();
  if (current.error) return dbError("page lookup", current.error);
  if (!current.data) return fail("Unknown page", 404);

  const { sections, ...rest } = input.data;
  const update = sections
    ? { ...rest, content_json: { ...((current.data.content_json as object) ?? {}), sections } }
    : rest;
  const { error } = await db.from("pages").update(update).eq("slug", slug.data);
  if (error) return dbError("api/admin/pages PATCH", error);
  revalidateCatalog();
  return json({ ok: true });
}
