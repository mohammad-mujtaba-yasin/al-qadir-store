// Pure helpers and types shared by the header, footer and WhatsApp button.
// No imports, so client components can use it without pulling in Supabase.

export const SUPPORT_EMAIL = "support@alqadir.in";
export const PICKUP_PINCODE = "431001";
export const DEFAULT_PHONE = "919175931299";
export const DEFAULT_PREFILL = "Hi, this is regarding an AL QADIR order.";

export type Contact = { phone: string; whatsapp: string; prefill: string };
export type NavCategory = { slug: string; name: string; size_label: string; badge: string | null; families: string[] };
export type SiteData = { contact: Contact; categories: NavCategory[]; notes: string[] };

/** Digits only, always with the 91 country code: "+91 91759-31299" -> "919175931299". */
export function toIndianDigits(raw: string | null | undefined): string | null {
  const digits = (raw ?? "").replace(/\D/g, "");
  if (/^[6-9]\d{9}$/.test(digits)) return `91${digits}`;
  if (/^91[6-9]\d{9}$/.test(digits)) return digits;
  return null;
}

export const telLink = (digits: string) => `tel:+${digits}`;
export const displayPhone = (digits: string) => `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
export const whatsappUrl = ({ whatsapp, prefill }: Contact) =>
  `https://wa.me/${whatsapp}${prefill ? `?text=${encodeURIComponent(prefill)}` : ""}`;

export const familyHref = (family: string) => `/shop?family=${encodeURIComponent(family.toLowerCase())}`;
export const categoryHref = (slug: string) => `/shop/${slug}`;
