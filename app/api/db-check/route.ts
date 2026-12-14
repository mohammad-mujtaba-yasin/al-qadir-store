import { NextResponse } from "next/server";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET /api/db-check -> { ok, counts: { categories, products } }
// Read-only proof that the service key works and docs/schema.sql ran (expect 6 and 10).
const noInput = z.object({}).strict();

export async function GET(request: Request) {
  const input = noInput.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!input.success) {
    return NextResponse.json({ ok: false, error: "This endpoint takes no input" }, { status: 400 });
  }

  try {
    const db = createServiceClient();
    // GET + limit(1), not head: a HEAD on a missing table comes back as "no error, count null".
    const [categories, products] = await Promise.all([
      db.from("categories").select("id", { count: "exact" }).limit(1),
      db.from("products").select("id", { count: "exact" }).limit(1),
    ]);
    const error = categories.error ?? products.error;
    if (error) throw new Error(error.message);
    if (categories.count === null || products.count === null) throw new Error("No count returned");

    return NextResponse.json({
      ok: true,
      counts: { categories: categories.count, products: products.count },
    });
  } catch (error) {
    console.error("api/db-check", error);
    return NextResponse.json({ ok: false, error: "Database not reachable" }, { status: 500 });
  }
}
