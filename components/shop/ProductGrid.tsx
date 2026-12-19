// Safe to restyle: grid columns and gaps. Products come in ready to show (lib/shop.ts).
// No Reveal on the grid: products must be visible before JavaScript loads on slow phones.

import ProductCard from "@/components/ProductCard";
import type { Product } from "@/lib/types";

type Props = { products: Product[]; empty?: string; priorityFirst?: boolean };

export default function ProductGrid({ products, empty = "New fragrances are on the way.", priorityFirst = false }: Props) {
  if (products.length === 0) {
    return <p className="surface text-bone/85">{empty}</p>;
  }

  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-10">
      {products.map((product, index) => (
        // data-fx is written by the reveal script (components/fx/reveal.ts), sometimes before a streamed grid hydrates.
        <li key={product.id} className="min-w-0" data-reveal suppressHydrationWarning>
          <ProductCard product={product} priority={priorityFirst && index === 0} />
        </li>
      ))}
    </ul>
  );
}
