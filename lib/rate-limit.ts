// Backend. Small per-IP limiter for public API routes (coupon checks), so codes cannot be guessed by the
// thousand. In memory per server instance: on Vercel it slows guessing a lot without a database round trip.

const hits = new Map<string, { count: number; resetAt: number }>();

/** Client IP from the proxy headers Vercel sets; "local" in development. */
export function clientIp(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "local";
}

/** true = allowed. `limit` requests per `windowMs` for each key. */
export function allow(key: string, limit = 20, windowMs = 60_000): boolean {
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
