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

/** What each product says about shipping (products.is_free_shipping / products.shipping_fee_override). */
export type ShippingRule = { free: boolean; override: number | null };

/**
 * Shipping for a whole cart. Free when the amount paid for products reaches the threshold, or when every
 * product ships free. Otherwise the highest fee among the products that do not ship free, where a product's
 * own override replaces the standard fee. One parcel, so one fee.
 */
export function shippingForCart(paid: number, rules: ShippingRule[], fees: Fees): number {
  const charged = rules.filter((rule) => !rule.free);
  if (paid <= 0 || charged.length === 0 || paid >= fees.freeShippingThreshold) return 0;
  return Math.max(...charged.map((rule) => rule.override ?? fees.shippingFee));
}
