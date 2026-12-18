// Browser helper for the admin pages: same-origin fetch to /api/admin/** with the admin's cookies.
// Always resolves to { ok, error } so components never deal with thrown network errors.

export type AdminResult<T> = ({ ok: true } & T) | { ok: false; error: string };

export async function adminRequest<T extends object = object>(
  url: string,
  method: "GET" | "POST" | "PATCH" | "DELETE" = "GET",
  body?: object | FormData,
): Promise<AdminResult<T>> {
  try {
    const isForm = body instanceof FormData;
    const res = await fetch(url, {
      method,
      cache: "no-store",
      headers: body && !isForm ? { "Content-Type": "application/json" } : undefined,
      body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
    });
    if (res.status === 403) return { ok: false, error: "Your session has ended. Please sign in again." };
    const data = (await res.json()) as AdminResult<T>;
    return data.ok ? data : { ok: false, error: data.error || "Something went wrong." };
  } catch {
    return { ok: false, error: "Network problem. Please try again." };
  }
}
