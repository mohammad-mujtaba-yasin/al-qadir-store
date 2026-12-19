// Safe to restyle: classes and markup. Data: one "categories" HomeSection from lib/homepage.ts: active
// categories in sort_order (or the ones its payload lists). A category switched on later appears by itself.

import CategoryCard from "@/components/shop/CategoryCard";
import SectionHeading from "@/components/ui/SectionHeading";
import type { HomeSection } from "@/lib/types";

type Props = { section: Extract<HomeSection, { kind: "categories" }>; index?: number; tinted?: boolean };

export default function CategoryTiles({ section, index, tinted = false }: Props) {
  return (
    <section aria-labelledby={`home-${section.key}`} className={`relative overflow-hidden border-b border-bone/10 ${tinted ? "section-tint" : ""}`}>
      <div className="container-lux section relative">
        <SectionHeading id={`home-${section.key}`} title={section.title} subtitle={section.subtitle} index={index} />
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 md:mt-16 md:gap-8 lg:grid-cols-3">
          {section.categories.map((category) => (
            <li key={category.id} className="min-w-0" data-reveal>
              <CategoryCard category={category} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
