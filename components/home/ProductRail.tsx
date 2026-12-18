// Safe to restyle: classes and markup. Data: one "products" HomeSection from lib/homepage.ts
// (bestsellers / new arrivals / featured, picked by the row's payload.filter). Cards lazy-load.

import Link from "next/link";
import ProductGrid from "@/components/shop/ProductGrid";
import type { HomeSection } from "@/lib/types";

type Props = { section: Extract<HomeSection, { kind: "products" }> };

export default function ProductRail({ section }: Props) {
  return (
    <section aria-labelledby={`home-${section.key}`} className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h2 id={`home-${section.key}`} className="font-serif text-[28px] font-semibold leading-9 text-cream">
            {section.title}
          </h2>
          {section.subtitle && <p className="mt-3 max-w-md text-cream/70">{section.subtitle}</p>}
        </div>
        {section.link && (
          <Link href={section.link.href} className="text-[13px] uppercase leading-5 tracking-[0.14em] text-gold hover:text-goldlight">
            {section.link.label}
          </Link>
        )}
      </div>
      <div className="mt-10">
        <ProductGrid products={section.products} />
      </div>
    </section>
  );
}
