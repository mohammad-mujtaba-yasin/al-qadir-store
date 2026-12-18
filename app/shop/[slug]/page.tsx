import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ProductFilter from "@/components/shop/ProductFilter";
import ProductGrid from "@/components/shop/ProductGrid";
import { getShop, getShopCategory } from "@/lib/shop";

// Static per category, refreshed every hour and after an admin save. Slugs come from the categories
// table: a category switched on later renders on first visit (dynamicParams), an inactive one is a 404.
export const revalidate = 3600;
export const dynamicParams = true;

type Props = { params: Promise<{ slug: string }> };

const small = "text-[13px] uppercase leading-5 tracking-[0.14em] text-gold";

export async function generateStaticParams() {
  const { categories } = await getShop();
  return categories.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await getShopCategory((await params).slug);
  if (!found) return { title: "Not found" };
  const { category } = found;
  return {
    title: category.name,
    description: category.description ?? `${category.name} ${category.size_label}`.trim(),
  };
}

export default async function CategoryPage({ params }: Props) {
  const found = await getShopCategory((await params).slug);
  if (!found) notFound();
  const { category, products } = found;
  const facts = [category.size_label, category.badge].filter(Boolean).join(" | ");

  return (
    <main className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
      <nav aria-label="Breadcrumb" className="text-[13px] leading-5 text-cream/50">
        <Link href="/shop" className="hover:text-gold">
          Shop
        </Link>{" "}
        / <span className="text-cream/80">{category.name}</span>
      </nav>

      {facts && <p className={`${small} mt-8`}>{facts}</p>}
      <h1 className="mt-4 font-serif text-[40px] font-bold leading-[48px] tracking-[-0.01em] text-cream">
        {category.name}
      </h1>
      {category.description && <p className="mt-3 max-w-md text-cream/70">{category.description}</p>}

      <div id="notes" className="mt-12 scroll-mt-24 border-t border-gold/20 pt-10">
        <Suspense fallback={<ProductGrid products={products} />}>
          <ProductFilter products={products} notes={category.families} />
        </Suspense>
      </div>
    </main>
  );
}
