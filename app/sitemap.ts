import type { MetadataRoute } from "next";
import { getShop } from "@/lib/shop";
import { categoryHref, productHref } from "@/lib/links";
import { siteUrl } from "@/lib/seo";

// /sitemap.xml: public pages plus every active category and product (from the DB, cached 1 hour).
// Private pages (admin, account, checkout, wishlist, preview) are left out on purpose.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const { categories, products } = await getShop().catch(() => ({ categories: [], products: [] }));
  const now = new Date();
  const page = (path: string, priority: number) => ({ url: `${base}${path}`, lastModified: now, priority });
  return [
    page("/", 1),
    page("/shop", 0.9),
    ...categories.map((c) => page(categoryHref(c.slug), 0.8)),
    ...products.map((p) => page(productHref(p.slug), 0.7)),
    page("/about", 0.5),
    page("/gifting", 0.5),
    page("/track", 0.3),
  ];
}
