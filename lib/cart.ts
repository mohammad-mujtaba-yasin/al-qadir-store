import type { CartItem } from "@/lib/types";

// Cart rules shared by the browser and the server. Pure, no imports beyond types (keeps the cart JS tiny).
// The browser stores ONLY [{ id, qty }]; anything else (a price, a name, bad ids) is dropped on read, and
// the server prices every line from the database (lib/cart-pricing.ts).

export const MAX_QTY = 10;
export const MAX_LINES = 20;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const isProductId = (value: unknown): value is string => typeof value === "string" && UUID.test(value);

/** Whole number 1..MAX_QTY, or null. */
export function cleanQty(value: unknown): number | null {
  const n = typeof value === "string" ? Number(value) : value;
  if (typeof n !== "number" || !Number.isFinite(n)) return null;
  const whole = Math.floor(n);
  return whole >= 1 ? Math.min(whole, MAX_QTY) : null;
}

/**
 * Any untrusted value (localStorage text, a request body) -> clean cart. Keeps only id + qty, merges
 * duplicate ids, caps qty and line count. Never throws.
 */
export function parseCart(raw: unknown): CartItem[] {
  let value = raw;
  if (typeof raw === "string") {
    try {
      value = JSON.parse(raw);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(value)) return [];
  const merged = new Map<string, number>();
  for (const entry of value) {
    const id = (entry as { id?: unknown })?.id;
    const qty = cleanQty((entry as { qty?: unknown })?.qty);
    if (!isProductId(id) || qty === null) continue;
    merged.set(id.toLowerCase(), Math.min((merged.get(id.toLowerCase()) ?? 0) + qty, MAX_QTY));
  }
  return Array.from(merged, ([id, qty]) => ({ id, qty })).slice(0, MAX_LINES);
}

export const cartCount = (items: CartItem[]) => items.reduce((sum, item) => sum + item.qty, 0);

export function withQty(items: CartItem[], id: string, qty: number): CartItem[] {
  const clean = cleanQty(qty);
  if (clean === null) return items.filter((item) => item.id !== id);
  const exists = items.some((item) => item.id === id);
  return parseCart(exists ? items.map((item) => (item.id === id ? { id, qty: clean } : item)) : [...items, { id, qty: clean }]);
}

export function withAdded(items: CartItem[], id: string, qty = 1): CartItem[] {
  const current = items.find((item) => item.id === id)?.qty ?? 0;
  return withQty(items, id, current + qty);
}
