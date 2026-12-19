// Delivery estimate shown on the product page. Pure, no imports. Real courier rates and serviceability
// arrive with shipping (Day10); until then every valid Indian pincode gets the standard promise:
// ships within 48 hours, delivered 4 to 6 days after dispatch.

export const SHIP_HOURS = 48;
export const DELIVERY_DAYS = { min: 4, max: 6 };

export const isPincode = (value: string) => /^[1-9]\d{5}$/.test(value.trim());

const day = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" });
const plusDays = (from: Date, days: number) => new Date(from.getTime() + days * 86_400_000);

export type DeliveryEstimate = { ships: string; delivery: string };

/** Latest dispatch is today + 2 days; delivery window counts from there. */
export function deliveryEstimate(pincode: string, now = new Date()): DeliveryEstimate | null {
  if (!isPincode(pincode)) return null;
  const dispatch = SHIP_HOURS / 24;
  const from = day.format(plusDays(now, dispatch + DELIVERY_DAYS.min));
  const to = day.format(plusDays(now, dispatch + DELIVERY_DAYS.max));
  return {
    ships: `Ships within ${SHIP_HOURS} hours`,
    delivery: `Delivery to ${pincode.trim()} in ${DELIVERY_DAYS.min}-${DELIVERY_DAYS.max} days after dispatch, about ${from} - ${to}`,
  };
}
