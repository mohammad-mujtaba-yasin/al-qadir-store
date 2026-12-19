import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";

// /robots.txt: shop pages are open; private and API paths are kept out of search.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/account", "/checkout", "/api", "/preview", "/wishlist", "/login", "/signup"] }],
    sitemap: `${siteUrl()}/sitemap.xml`,
    host: siteUrl(),
  };
}
