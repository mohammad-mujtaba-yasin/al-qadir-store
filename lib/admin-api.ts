import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import type { ZodError } from "zod";
import { getAdminEmail } from "@/lib/admin";

// Small helpers shared by app/api/admin/** route handlers. Server only (route handlers import it).

export const json = (body: Record<string, unknown>, status = 200) => NextResponse.json(body, { status });
export const forbidden = () => json({ ok: false, error: "Forbidden" }, 403);
export const fail = (error: string, status = 400) => json({ ok: false, error }, status);
export const firstIssue = (error: ZodError) => {
  const issue = error.issues[0];
  return issue ? `${issue.path.join(".") || "input"}: ${issue.message}` : "Invalid input";
};

/**
 * True for a signed-in, verified admin. Every admin route calls this first and returns forbidden().
 * Writes (non-GET) must also come from this site: a mismatched Origin header is refused (CSRF guard).
 */
export async function isAdminRequest(request?: Request): Promise<boolean> {
  if (request && request.method !== "GET") {
    const origin = request.headers.get("origin");
    if (origin && origin !== new URL(request.url).origin) return false;
    const site = request.headers.get("sec-fetch-site");
    if (site && site !== "same-origin") return false;
  }
  return (await getAdminEmail()) !== null;
}

/**
 * After any catalog change: refresh every cached page that shows categories or products
 * (/shop, /shop/[slug], and the header mega-menu inside the root layout).
 */
export function revalidateCatalog() {
  revalidatePath("/", "layout");
}

/** Supabase error -> short admin message. 23505 unique slug, 23503 still referenced, 23514 a check rule. */
export function dbError(
  label: string,
  error: { code?: string; message: string },
  referencedMessage = "Move this category's products first.",
) {
  if (error.code === "23505") return fail("That slug is already used.", 409);
  if (error.code === "23503") return fail(referencedMessage, 409);
  if (error.code === "23514") return fail("Check the numbers: price above 0, MRP at least the price, stock 0 or more.");
  console.error(label, error.message);
  return fail("Could not save. Please try again.", 500);
}
