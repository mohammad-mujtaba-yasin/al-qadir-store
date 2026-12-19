// Safe to restyle: grid columns and gaps. Products come in ready to show (lib/shop.ts).
// No Reveal on the grid: products must be visible before JavaScript loads on slow phones.

import ProductCard from "@/components/ProductCard";
import type { Product } from "@/lib/types";

type Props = { products: Product[]; empty?: string; priorityFirst?: boolean };

export default function ProductGrid({ products, empty = "New fragrances are on the way.", priorityFirst = false }: Props) {
  if (products.length === 0) {
    return <p className="rounded-2xl border border-gold/20 bg-card/25 p-5 text-cream/70 md:p-8">{empty}</p>;
  }

  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-10 lg:grid-cols-4">
      {products.map((product, index) => (
        <li key={product.id} className="min-w-0">
          <ProductCard product={product} priority={priorityFirst && index === 0} />
        </li>
      ))}
    </ul>
  );
}
