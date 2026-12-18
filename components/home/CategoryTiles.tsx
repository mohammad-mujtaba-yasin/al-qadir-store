// Safe to restyle: classes and markup. Data: one "categories" HomeSection from lib/homepage.ts: active
// categories in sort_order (or the ones its payload lists). A category switched on later appears by itself.

import CategoryCard from "@/components/shop/CategoryCard";
import type { HomeSection } from "@/lib/types";

type Props = { section: Extract<HomeSection, { kind: "categories" }> };

export default function CategoryTiles({ section }: Props) {
  return (
    <section aria-labelledby={`home-${section.key}`} className="border-t border-gold/20">
      <div className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
        <h2 id={`home-${section.key}`} className="font-serif text-[28px] font-semibold leading-9 text-cream">
          {section.title}
        </h2>
        {section.subtitle && <p className="mt-3 max-w-md text-cream/70">{section.subtitle}</p>}
        <ul className="mt-10 grid gap-10 md:grid-cols-2 lg:grid-cols-3">
          {section.categories.map((category) => (
            <li key={category.id} className="min-w-0">
              <CategoryCard category={category} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
