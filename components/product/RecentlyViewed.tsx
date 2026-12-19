// Safe to restyle. Logic: remembers viewed product slugs (never prices) in this browser only, and shows
// the others that are still for sale. `products` is today's active catalog from the server.

"use client";

import { useEffect, useState } from "react";
import ProductGrid from "@/components/shop/ProductGrid";
import type { Product } from "@/lib/types";

type Props = { current: string; products: Product[] };

const KEY = "alqadir:recent";
const KEEP = 8;
const SHOW = 4;

function readSlugs(): string[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((s): s is string => typeof s === "string") : [];
  } catch {
    return [];
  }
}

export default function RecentlyViewed({ current, products }: Props) {
  const [slugs, setSlugs] = useState<string[]>([]);

  useEffect(() => {
    const previous = readSlugs().filter((slug) => slug !== current);
    try {
      window.localStorage.setItem(KEY, JSON.stringify([current, ...previous].slice(0, KEEP)));
    } catch {
      // Private mode or storage full: the list just stays empty.
    }
    setSlugs(previous);
  }, [current]);

  const shown = slugs
    .map((slug) => products.find((product) => product.slug === slug))
    .filter((product): product is Product => !!product)
    .slice(0, SHOW);
  if (shown.length === 0) return null;

  return (
    <section aria-labelledby="recently-viewed" className="border-t border-gold/20 pt-10">
      <h2 id="recently-viewed" className="font-serif text-[28px] font-semibold leading-9 text-cream">
        Recently viewed
      </h2>
      <div className="mt-6">
        <ProductGrid products={shown} />
      </div>
    </section>
  );
}
