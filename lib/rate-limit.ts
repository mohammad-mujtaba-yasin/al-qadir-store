import type { SupabaseClient } from "@supabase/supabase-js";

// Backend. Per-visitor limits for public API routes (checkout, coupons, track, reviews, quote).
// Counted in the database (rate_limits + rate_hit(), docs/migration-day12.sql) so the limit holds across
// every Vercel instance. If the database call fails, it falls back to an in-memory count for this instance
// rather than blocking real customers. Routes pass their service client in.

const hits = new Map<string, { count: number; resetAt: number }>();

/** Client IP from the proxy headers Vercel sets; "local" in development. */
export function clientIp(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "local";
}

function allowInMemory(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || entry.resetAt <= now) {
    if (hits.size > 5000) hits.clear(); // keep memory bounded
    hits.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  entry.count += 1;
  return entry.count <= limit;
}

/** true = allowed. `limit` requests per `windowMs` for each key (default 1 minute). */
export async function allow(db: SupabaseClient | null, key: string, limit = 20, windowMs = 60_000): Promise<boolean> {
  if (db) {
    const { data, error } = await db.rpc("rate_hit", { p_key: key.slice(0, 200), p_limit: limit, p_window_seconds: Math.ceil(windowMs / 1000) });
    if (!error && typeof data === "boolean") return data;
    if (error) console.error("rate_hit", error.message);
  }
  return allowInMemory(key, limit, windowMs);
}
