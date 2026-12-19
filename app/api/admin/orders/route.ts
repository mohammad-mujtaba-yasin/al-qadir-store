import type { NextRequest } from "next/server";
import { fail, firstIssue, forbidden, isAdminRequest, json } from "@/lib/admin-api";
import { listOrdersAdmin, orderListQuerySchema } from "@/lib/admin-orders";
import { createServiceClient } from "@/lib/supabase/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET /api/admin/orders?q=&status=&page= -> { ok, orders[], matched, page, pageSize }
// Confirmed orders only (unfinished checkouts are not orders), newest first.
export async function GET(request: NextRequest) {
  if (!(await isAdminRequest(request))) return forbidden();
  const query = orderListQuerySchema.safeParse(Object.fromEntries(request.nextUrl.searchParams));
  if (!query.success) return fail(firstIssue(query.error));
  try {
    return json({ ok: true, ...(await listOrdersAdmin(createServiceClient(), query.data)) });
  } catch (error) {
    console.error("api/admin/orders", error instanceof Error ? error.message : "failed");
    return fail("Could not load orders.", 500);
  }
}
