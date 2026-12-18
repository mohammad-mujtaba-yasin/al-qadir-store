import { NextResponse, type NextRequest } from "next/server";
import { getAdminEmail, hasFullPhoneAccess } from "@/lib/admin";
import { customerQuerySchema, listCustomers } from "@/lib/admin-customers";
import { createServiceClient } from "@/lib/supabase/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET /api/admin/customers?q=&page= -> { ok, total, matched, page, pageSize, customers[] }
// Phones are masked server-side unless the admin is in ADMIN_EMAILS.
export async function GET(request: NextRequest) {
  const adminEmail = await getAdminEmail();
  if (!adminEmail) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }

  const query = customerQuerySchema.safeParse(Object.fromEntries(request.nextUrl.searchParams));
  if (!query.success) {
    return NextResponse.json({ ok: false, error: query.error.issues[0]?.message ?? "Invalid query" }, { status: 400 });
  }

  try {
    const result = await listCustomers(createServiceClient(), query.data, {
      fullPhones: hasFullPhoneAccess(adminEmail),
    });
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    console.error("api/admin/customers", error);
    return NextResponse.json({ ok: false, error: "Could not load customers" }, { status: 500 });
  }
}
