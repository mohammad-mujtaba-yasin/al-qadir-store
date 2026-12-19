// Safe to restyle: classes and markup. Data: one ShopCategory from getShop (lib/shop.ts).
// image_url comes from the categories bucket (admin upload); the line artwork shows until there is one.

import Image from "next/image";
import Link from "next/link";
import BottleMark from "@/components/BottleMark";
import { shapeFor } from "@/lib/catalog";
import { categoryHref } from "@/lib/links";
import type { ShopCategory } from "@/lib/types";

type Props = { category: ShopCategory; priority?: boolean };

const small = "text-[13px] uppercase leading-5 tracking-[0.14em] text-gold";

export default function CategoryCard({ category, priority = false }: Props) {
  return (
    <Link href={categoryHref(category.slug)} className="group block h-full">
      <article className="flex h-full flex-col">
        <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-gold/10 bg-card/25">
          <div className="bg-pattern absolute inset-0 opacity-5" aria-hidden="true" />
          {category.image_url ? (
            <Image
              src={category.image_url}
              alt={category.name}
              fill
              priority={priority}
              sizes="(min-width: 768px) 33vw, 100vw"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <BottleMark shape={shapeFor(category)} className="h-1/2 w-auto text-gold/70" />
            </div>
          )}
        </div>
        <p className={`${small} mt-4`}>{[category.size_label, category.badge].filter(Boolean).join(" | ")}</p>
        <h2 className="mt-1 font-serif text-[28px] font-semibold leading-9 text-cream group-hover:text-goldlight">
          {category.name}
        </h2>
        {category.description && <p className="mt-2 text-cream/70">{category.description}</p>}
        <p className="mt-3 text-[13px] leading-5 text-cream/50">
          {category.count} {category.count === 1 ? "fragrance" : "fragrances"}
          {category.families.length > 0 && ` | ${category.families.join(", ")}`}
        </p>
      </article>
    </Link>
  );
}
