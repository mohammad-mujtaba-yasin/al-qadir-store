// Shipping rules, pure (no imports): parcel size/weight and courier choice. Used by the shipping API routes.
// Weight and box come from each product's category (copied onto the product row, see lib/admin-products.ts):
// attar 0.2 kg in 12x10x8, bakhoor 0.5 kg in 15x12x8 today. A parcel with more than one item, or items from
// different categories, goes in the combo box (env SHIPPING_COMBO_BOX, else the default below). Surface only.

export type ParcelItem = { qty: number; weight_kg: number; length_cm: number; breadth_cm: number; height_cm: number };
export type Parcel = { weight_kg: number; length_cm: number; breadth_cm: number; height_cm: number };

export type CourierRate = {
  courier_company_id: number;
  courier_name: string;
  charge: number;
  etd: string;
  etd_days: number | null;
  cod: boolean;
};

const DEFAULT_COMBO_BOX = "18x15x10";

function comboBox(): Omit<Parcel, "weight_kg"> {
  const raw = (process.env.SHIPPING_COMBO_BOX ?? DEFAULT_COMBO_BOX).split("x").map(Number);
  const [l, b, h] = raw.length === 3 && raw.every((n) => n > 0) ? raw : DEFAULT_COMBO_BOX.split("x").map(Number);
  return { length_cm: l, breadth_cm: b, height_cm: h };
}

/** One parcel for the whole order. Weight is the sum, rounded up to 0.1 kg, never below 0.1. */
export function parcelFor(items: ParcelItem[]): Parcel {
  const units = items.reduce((n, item) => n + item.qty, 0);
  const weight = items.reduce((kg, item) => kg + item.weight_kg * item.qty, 0);
  const weight_kg = Math.max(0.1, Math.ceil(weight * 10) / 10);
  const first = items[0];
  if (units === 1 && first) {
    return { weight_kg, length_cm: first.length_cm, breadth_cm: first.breadth_cm, height_cm: first.height_cm };
  }
  return { weight_kg, ...comboBox() };
}

/** Cheapest first; ties go to the faster courier. The first entry is the auto-selected one. */
export function sortCheapest(rates: CourierRate[]): CourierRate[] {
  return [...rates].sort((a, b) => a.charge - b.charge || (a.etd_days ?? 99) - (b.etd_days ?? 99));
}

/** Public tracking page for an AWB (Shiprocket's), used until the courier gives its own link. */
export const trackingUrlFor = (awb: string) => `https://shiprocket.co/tracking/${encodeURIComponent(awb)}`;

const FLOW = ["placed", "packed", "shipped", "out_for_delivery", "delivered"];

/** Courier status text -> our order_status, forward only. Returns (RTO), cancelled and unknown text change
 * nothing; delivered and cancelled orders never move. */
export function statusFromShiprocket(text: string, current: string): string {
  const next = mapStatus(text.toLowerCase(), current);
  if (current === "cancelled" || current === "delivered") return current;
  return FLOW.indexOf(next) > FLOW.indexOf(current) ? next : current;
}

function mapStatus(s: string, current: string): string {
  if (s.includes("rto") || s.includes("return")) return current;
  if (s.includes("delivered") && !s.includes("undelivered")) return "delivered";
  if (s.includes("out for delivery")) return "out_for_delivery";
  if (s.includes("cancel")) return current;
  if (s.includes("transit") || s.includes("shipped") || s.includes("picked")) return "shipped";
  if (s.includes("pickup") || s.includes("manifest") || s.includes("awb")) return "packed";
  return current;
}
