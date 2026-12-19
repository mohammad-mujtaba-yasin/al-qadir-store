// SEO helpers, pure. Canonical site URL (NEXT_PUBLIC_SITE_URL in production, else https://alqadir.in) and
// the JSON-LD objects for Google. Data comes from the mapped catalog/settings; nothing hardcoded but the brand.

import type { Contact } from "@/lib/links";
import type { ProductDetail } from "@/lib/types";

export const OG_IMAGE = "https://alqadir.in/og-cover.jpg";

export function siteUrl(): string {
  const env = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  const url = process.env.NODE_ENV === "production" && /^https:\/\//.test(env) ? env : "https://alqadir.in";
  return url.replace(/\/$/, "");
}

export function organizationJsonLd(contact: Contact, email: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "AL QADIR",
    url: siteUrl(),
    logo: OG_IMAGE,
    contactPoint: [{ "@type": "ContactPoint", telephone: `+${contact.phone}`, email, contactType: "customer support", areaServed: "IN" }],
  };
}

export function productJsonLd(product: ProductDetail, url: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.slug,
    brand: { "@type": "Brand", name: "AL QADIR" },
    description: product.short_description ?? product.description ?? undefined,
    image: product.images.length > 0 ? product.images : [OG_IMAGE],
    category: product.category.name,
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "INR",
      price: product.price,
      availability: product.stock.state === "out" ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
    },
    ...(product.rating_count > 0
      ? { aggregateRating: { "@type": "AggregateRating", ratingValue: product.rating_avg, reviewCount: product.rating_count } }
      : {}),
  };
}

/** JSON for a <script type="application/ld+json">, safe against "</script>" in any text. */
export const jsonLdText = (data: object) => JSON.stringify(data).replace(/</g, "\\u003c");
