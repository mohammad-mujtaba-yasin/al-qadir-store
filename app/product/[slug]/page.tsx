import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductGallery from "@/components/product/ProductGallery";
import ProductInfo from "@/components/product/ProductInfo";
import RecentlyViewed from "@/components/product/RecentlyViewed";
import ReviewList from "@/components/product/ReviewList";
import ProductGrid from "@/components/shop/ProductGrid";
import { categoryHref, productHref } from "@/lib/links";
import { getActiveProductSlugs, getProductDetail } from "@/lib/products";
import { OG_IMAGE, jsonLdText, productJsonLd, siteUrl } from "@/lib/seo";
import { getShop } from "@/lib/shop";

// Static per product, refreshed every hour and right after an admin save. Only active products in
// active categories render; a hidden product (or one added later) is handled on first visit.
export const revalidate = 3600;
export const dynamicParams = true;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getActiveProductSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await getProductDetail((await params).slug);
  if (!found) return { title: "Not found" };
  const { product } = found;
  const description = product.short_description ?? `${product.name} ${product.category.size_label}`.trim();
  // A page-level openGraph replaces the root one, so always give an image: the product photo, else the cover.
  const images = [product.images[0] ? { url: product.images[0] } : { url: OG_IMAGE, width: 1200, height: 630 }];
  return { title: product.name, description, openGraph: { title: product.name, description, images } };
}

export default async function ProductPage({ params }: Props) {
  const slug = (await params).slug;
  const [found, shop] = await Promise.all([getProductDetail(slug), getShop()]);
  if (!found) notFound();
  const { product, related } = found;

  return (
    <main className="mx-auto max-w-7xl px-5 py-10 md:px-8 md:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdText(productJsonLd(product, `${siteUrl()}${productHref(product.slug)}`)) }}
      />
      <nav aria-label="Breadcrumb" className="break-words text-[13px] leading-5 text-cream/50">
        <Link href="/shop" className="hover:text-gold">
          Shop
        </Link>{" "}
        /{" "}
        <Link href={categoryHref(product.category.slug)} className="hover:text-gold">
          {product.category.name}
        </Link>{" "}
        / <span className="text-cream/80">{product.name}</span>
      </nav>

      <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-16">
        <ProductGallery product={product} />
        <ProductInfo product={product} />
      </div>

      <div className="mt-16 space-y-16 md:mt-24 md:space-y-24">
        <ReviewList reviews={product.reviews} ratingAvg={product.rating_avg} ratingCount={product.rating_count} />

        {related.length > 0 && (
          <section aria-labelledby="related" className="border-t border-gold/20 pt-10">
            <h2 id="related" className="font-serif text-[28px] font-semibold leading-9 text-cream">
              You may also like
            </h2>
            <div className="mt-6">
              <ProductGrid products={related} />
            </div>
          </section>
        )}

        <RecentlyViewed current={product.slug} products={shop.products} />
      </div>
    </main>
  );
}
