import type { Metadata } from "next";
import { Suspense } from "react";
import CategoryCard from "@/components/shop/CategoryCard";
import ProductFilter from "@/components/shop/ProductFilter";
import ProductGrid from "@/components/shop/ProductGrid";
import SectionHeading from "@/components/ui/SectionHeading";
import { getShop } from "@/lib/shop";

export const metadata: Metadata = {
  title: "Shop",
  description: "Pure, alcohol-free attar and bakhoor. Shop by collection or by scent family.",
};

// Static, refreshed every hour and right after an admin save (revalidatePath in the admin API).
export const revalidate = 3600;

/** Every active category in sort_order, then all products with search (?q=) and scent family (?family=). */
export default async function ShopPage() {
  const { categories, products, notes } = await getShop();

  return (
    <main>
      <section className="relative overflow-hidden border-b border-bone/10">
        <div className="hero-glow absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="container-lux relative pb-6 pt-8 md:pb-12 md:pt-16">
          <SectionHeading as="h1" label="The collection" title="Shop" subtitle="Pure, alcohol-free. Choose a collection or a scent family." />

          {categories.length === 0 ? (
            <p className="surface mt-8 text-bone/85">New collections are on the way.</p>
          ) : (
            <ul className="mt-6 grid grid-cols-2 gap-2.5 md:mt-10 md:gap-4 lg:grid-cols-3">
              {categories.map((category, index) => (
                <li key={category.id} className="min-w-0" data-reveal>
                  <CategoryCard category={category} priority={index === 0} compact />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section id="notes" className="scroll-mt-24">
        <div className="container-lux pb-20 pt-7 md:pb-32 md:pt-14">
          <p className="eyebrow">Shop by Notes</p>
          <h2 className="h2 mt-3">Find your scent</h2>
          <div className="mt-5">
            <Suspense fallback={<ProductGrid products={products} />}>
              <ProductFilter products={products} notes={notes} />
            </Suspense>
          </div>
        </div>
      </section>
    </main>
  );
}
