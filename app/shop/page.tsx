import type { Metadata } from "next";
import { Suspense } from "react";
import CategoryCard from "@/components/shop/CategoryCard";
import ProductFilter from "@/components/shop/ProductFilter";
import ProductGrid from "@/components/shop/ProductGrid";
import { getShop } from "@/lib/shop";

export const metadata: Metadata = {
  title: "Shop",
  description: "Pure, alcohol-free attar and bakhoor. Shop by collection or by scent family.",
};

// Static, refreshed every hour and right after an admin save (revalidatePath in the admin API).
export const revalidate = 3600;

const small = "text-[13px] uppercase leading-5 tracking-[0.14em] text-gold";

/** Every active category in sort_order, then all products with search (?q=) and scent family (?family=). */
export default async function ShopPage() {
  const { categories, products, notes } = await getShop();

  return (
    <main>
      <section className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
        <p className={small}>The collection</p>
        <h1 className="mt-4 font-serif text-[40px] font-bold leading-[48px] tracking-[-0.01em] text-cream">Shop</h1>
        <p className="mt-3 max-w-md text-cream/70">Pure, alcohol-free. Choose a collection or a scent family.</p>

        {categories.length === 0 ? (
          <p className="mt-10 rounded-2xl border border-gold/20 bg-card/25 p-5 text-cream/70 md:p-8">
            New collections are on the way.
          </p>
        ) : (
          <ul className="mt-10 grid gap-10 md:grid-cols-2 lg:grid-cols-3">
            {categories.map((category, index) => (
              <li key={category.id} className="min-w-0">
                <CategoryCard category={category} priority={index === 0} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section id="notes" className="scroll-mt-24 border-t border-gold/20">
        <div className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
          <p className={small}>Shop by Notes</p>
          <h2 className="mt-4 font-serif text-[28px] font-semibold leading-9 text-cream">Find your scent</h2>
          <div className="mt-8">
            <Suspense fallback={<ProductGrid products={products} />}>
              <ProductFilter products={products} notes={notes} />
            </Suspense>
          </div>
        </div>
      </section>
    </main>
  );
}
