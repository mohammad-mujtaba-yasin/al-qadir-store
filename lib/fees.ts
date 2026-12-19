// Shipping and COD fees. Pure (no imports), so the cart drawer and the server share the same math.
// Live values come from the settings table (lib/site.ts reads them, cached 1 hour); these defaults are
// only the fallback when settings and env are both missing. Checkout recalculates on the server.

export type Fees = { freeShippingThreshold: number; shippingFee: number; codFee: number };

export const DEFAULT_FEES: Fees = { freeShippingThreshold: 999, shippingFee: 79, codFee: 49 };

/** Whole rupees >= 0, or null for anything else ("", "abc", "-5"). */
export function toRupees(value: string | undefined | null): number | null {
  if (value === undefined || value === null || value.trim() === "") return null;
  const n = Number(value);
  return Number.isInteger(n) && n >= 0 ? n : null;
}

/** Shipping for a cart subtotal: free at or above the threshold, nothing for an empty cart. */
export function shippingFor(subtotal: number, fees: Fees): number {
  if (subtotal <= 0 || subtotal >= fees.freeShippingThreshold) return 0;
  return fees.shippingFee;
}

/** Rupees still needed for free shipping (0 once reached). */
export function freeShippingGap(subtotal: number, fees: Fees): number {
  return Math.max(0, fees.freeShippingThreshold - subtotal);
}
