// Pure helpers and types shared by the header, footer and WhatsApp button.
// No imports, so client components can use it without pulling in Supabase.
// The phone/pincode values are fallbacks only: the live numbers come from the settings table (lib/site.ts).

export const SUPPORT_EMAIL = "support@alqadir.in";
export const PICKUP_PINCODE = "431001";
/** One support number for Call (support_phone) and WhatsApp (whatsapp_number): +91 88066 41993. */
export const DEFAULT_PHONE = "918806641993";
export const DEFAULT_WHATSAPP = DEFAULT_PHONE;
export const DEFAULT_PREFILL = "Hi, I have a query.";
/** WhatsApp support hours, shown wherever support is offered. Replies are by a person: no automatic replies. */
export const SUPPORT_HOURS = "Monday to Saturday, 10:00 AM to 5:00 PM; Sunday: Closed.";

export type Contact = { phone: string; whatsapp: string; prefill: string };
export type NavCategory = { slug: string; name: string; size_label: string; badge: string | null; families: string[] };
/** Shipping fees (see lib/fees.ts); kept as a plain shape here so links.ts stays import-free. */
export type SiteFees = { freeShippingThreshold: number; shippingFee: number; codFee: number };
export type SiteData = { contact: Contact; fees: SiteFees; categories: NavCategory[]; notes: string[] };

/** Digits only, always with the 91 country code: "+91 88066-41993" -> "918806641993". */
export function toIndianDigits(raw: string | null | undefined): string | null {
  const digits = (raw ?? "").replace(/\D/g, "");
  if (/^[6-9]\d{9}$/.test(digits)) return `91${digits}`;
  if (/^91[6-9]\d{9}$/.test(digits)) return digits;
  return null;
}

export const telLink = (digits: string) => `tel:+${digits}`;
export const displayPhone = (digits: string) => `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
/**
 * WhatsApp is SUPPORT ONLY, never ordering: the floating button, footer and menu support links, always with
 * settings.whatsapp_prefill. Never put a product, price, cart, total or order id in the text.
 * Orders go through /checkout only.
 */
export const whatsappUrl = ({ whatsapp, prefill }: Contact) =>
  `https://wa.me/${whatsapp}${prefill ? `?text=${encodeURIComponent(prefill)}` : ""}`;

// Every site URL is built here, so a route rename is a one-line change.
export const familyHref = (family: string) => `/shop?family=${encodeURIComponent(family.toLowerCase())}#notes`;
export const categoryHref = (slug: string) => `/shop/${encodeURIComponent(slug)}`;
export const productHref = (slug: string) => `/product/${encodeURIComponent(slug)}`;
export const GIFTING_HREF = "/gifting";
/** The categories row shown on /gifting (switch it on in admin to publish). Env GIFTING_CATEGORY_SLUG overrides. */
export const GIFTING_CATEGORY_SLUG = process.env.GIFTING_CATEGORY_SLUG || "gift-sets";
export const HELP_LINKS = [
  { href: "/account", label: "Account" },
  { href: "/wishlist", label: "Wishlist" },
  { href: "/track", label: "Track order" },
  { href: "/about", label: "About" },
] as const;
