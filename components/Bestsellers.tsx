import ProductCard from "@/components/ProductCard";
import Reveal from "@/components/Reveal";
import { pickBestsellers } from "@/lib/catalog";
import type { Product } from "@/lib/types";

type Props = { products: Product[] };

export default function Bestsellers({ products }: Props) {
  const picks = pickBestsellers(products);
  if (picks.length === 0) return null;

  return (
    <section id="bestsellers" className="border-b border-gold/20 py-16 md:py-24">
      <Reveal className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="text-[13px] uppercase leading-5 tracking-[0.14em] text-gold">Most loved</p>
            <h2 className="mt-2 font-serif text-[28px] font-semibold leading-9 text-cream">Bestsellers</h2>
          </div>
          <a
            href="#shop"
            className="text-[13px] uppercase leading-5 tracking-[0.14em] text-gold transition-colors hover:text-goldlight"
          >
            Shop all
          </a>
        </div>
        <div className="no-scrollbar -mx-5 mt-10 flex snap-x snap-mandatory scroll-px-5 gap-6 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-4 md:gap-10 md:overflow-visible md:px-0">
          {picks.map((product) => (
            <div key={product.id} className="w-[70%] shrink-0 snap-start md:w-auto">
              <ProductCard product={product} sizes="(min-width: 768px) 25vw, 70vw" />
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
