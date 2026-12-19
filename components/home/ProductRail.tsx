// Safe to restyle: classes and markup. Data: one "products" HomeSection from lib/homepage.ts
// (bestsellers / new arrivals / featured, picked by the row's payload.filter). Cards lazy-load.

import ProductGrid from "@/components/shop/ProductGrid";
import SectionHeading from "@/components/ui/SectionHeading";
import type { HomeSection } from "@/lib/types";

type Props = { section: Extract<HomeSection, { kind: "products" }>; index?: number; tinted?: boolean };

export default function ProductRail({ section, index, tinted = false }: Props) {
  return (
    <section aria-labelledby={`home-${section.key}`} className={`border-b border-bone/10 ${tinted ? "section-tint" : ""}`}>
      <div className="container-lux section">
        {section.title && (
          <SectionHeading id={`home-${section.key}`} title={section.title} subtitle={section.subtitle} index={index} action={section.link} />
        )}
        <div className="mt-12 md:mt-16">
          <ProductGrid products={section.products} />
        </div>
      </div>
    </section>
  );
}
