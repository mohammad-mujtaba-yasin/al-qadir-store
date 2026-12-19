// Safe to restyle. Used by /preview with dummy data; real shop pages use components/shop/*.

import ProductCard from "@/components/ProductCard";
import Reveal from "@/components/Reveal";
import { groupByCategory } from "@/lib/catalog";
import type { Product } from "@/lib/types";

type Props = { products: Product[] };

const small = "text-[13px] uppercase leading-5 tracking-[0.14em] text-gold";

export default function ShopList({ products }: Props) {
  const groups = groupByCategory(products);

  return (
    <section id="shop" className="py-16 md:py-24">
      <Reveal className="mx-auto max-w-7xl px-5 md:px-8">
        <p className={small}>The collection</p>
        <h2 className="mt-2 font-serif text-[28px] font-semibold leading-9 text-cream">Shop</h2>
        <p className="mt-3 max-w-md text-cream/70">Pure 12ml attar and 50g bakhoor, each under ₹1000.</p>

        {groups.length === 0 ? (
          <p className="mt-10 rounded-2xl border border-gold/20 bg-card/25 p-5 text-cream/70 md:p-8">
            New fragrances are on the way.
          </p>
        ) : (
          groups.map(({ category, items }) => (
            <div key={category.id} className="mt-12 border-t border-gold/20 pt-8 md:mt-16">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-serif text-2xl font-semibold leading-8 text-cream">{category.name}</h3>
                <p className={small}>{category.size_label}</p>
              </div>
              <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-10 lg:grid-cols-4">
                {items.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          ))
        )}
      </Reveal>
    </section>
  );
}
