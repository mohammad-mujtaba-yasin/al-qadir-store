import { getHomepageSections } from "@/lib/catalog-server";
import { isSectionType, linkSchema, parsePayload, storageImageSchema } from "@/lib/homepage-payload";
import { getShop, type Shop } from "@/lib/shop";
import type { Banner, HomeLink, HomeSection, Product } from "@/lib/types";
import type { HomepageSectionRow } from "@/lib/types-db";

// Backend. The one place homepage_sections rows become HomeSection UI types (lib/types.ts).
// Anon client, no cookies, cached 1 hour (refreshed at once by admin saves). Rows come active-only and in
// sort_order; a section with nothing to show (no products, no banners, unknown type) is left out.

const safeLink = (href: string | null | undefined) => (href && linkSchema.safeParse(href).success ? href : null);
/** A photo URL next/image may load, or null (anything outside our storage would break the page). */
const safeImage = (url: string | null | undefined) => (url && storageImageSchema.safeParse(url).success ? url : null);

function link(href: string | null | undefined, label: string): HomeLink | null {
  const ok = safeLink(href);
  return ok ? { label, href: ok } : null;
}

function toSection(row: HomepageSectionRow, shop: Shop): HomeSection | null {
  if (!isSectionType(row.type)) return null;
  const base = { key: row.key, subtitle: row.subtitle };

  switch (row.type) {
    case "hero": {
      const payload = parsePayload("hero", row.payload);
      if (!payload || !row.title) return null;
      const featured: Product | null =
        shop.products.find((p) => p.slug === payload.featured_slug) ??
        shop.products.find((p) => p.is_featured) ??
        shop.products.find((p) => p.is_bestseller) ??
        null;
      return {
        ...base,
        kind: "hero",
        title: row.title,
        image: safeImage(row.image_url) ?? safeImage(featured?.image_url),
        cta: link(row.link_url, payload.cta_label ?? "Shop the collection"),
        featured,
      };
    }
    case "product_rail": {
      const payload = parsePayload("product_rail", row.payload);
      if (!payload || !row.title) return null;
      const products = shop.products.filter((p) => p[payload.filter]).slice(0, payload.limit);
      if (products.length === 0) return null;
      return { ...base, kind: "products", title: row.title, link: link(row.link_url, "View all"), products };
    }
    case "collections":
    case "category_grid": {
      const slugs = row.type === "collections" ? parsePayload("collections", row.payload)?.category_slugs : undefined;
      const categories = slugs?.length
        ? slugs.flatMap((slug) => shop.categories.filter((c) => c.slug === slug))
        : shop.categories;
      if (!row.title || categories.length === 0) return null;
      return { ...base, kind: "categories", title: row.title, categories };
    }
    case "banners": {
      const payload = parsePayload("banners", row.payload);
      const banners: Banner[] = (payload?.items ?? []).map((item) => ({
        image: item.image_url,
        title: item.title ?? null,
        subtitle: item.subtitle ?? null,
        href: safeLink(item.link_url),
      }));
      const ownImage = safeImage(row.image_url);
      if (banners.length === 0 && ownImage) {
        banners.push({ image: ownImage, title: row.title, subtitle: row.subtitle, href: safeLink(row.link_url) });
      }
      if (banners.length === 0) return null;
      return { kind: "banners", key: row.key, title: row.title, banners };
    }
  }
}

/** Every active homepage section with its data filled in, ready for app/page.tsx. */
export async function getHomepage(): Promise<HomeSection[]> {
  const [rows, shop] = await Promise.all([getHomepageSections(), getShop()]);
  return rows.map((row) => toSection(row, shop)).filter((section): section is HomeSection => section !== null);
}
