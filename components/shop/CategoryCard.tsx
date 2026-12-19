// Safe to restyle: classes and markup. Data: one ShopCategory from getShop (lib/shop.ts).
// image_url comes from the categories bucket (admin upload); the line artwork shows until there is one.
// `compact` is the slim row used at the top of /shop so products stay high on a phone screen.

import Image from "next/image";
import Link from "next/link";
import BottleMark from "@/components/BottleMark";
import { shapeFor } from "@/lib/catalog";
import { categoryHref } from "@/lib/links";
import type { ShopCategory } from "@/lib/types";

type Props = { category: ShopCategory; priority?: boolean; compact?: boolean };

function Art({ category, priority, sizes }: { category: ShopCategory; priority: boolean; sizes: string }) {
  return category.image_url ? (
    <Image src={category.image_url} alt={category.name} fill priority={priority} sizes={sizes} className="object-cover" />
  ) : (
    <div className="flex h-full items-center justify-center">
      <BottleMark shape={shapeFor(category)} className="h-1/2 w-auto text-bone/70" />
    </div>
  );
}

export default function CategoryCard({ category, priority = false, compact = false }: Props) {
  const facts = [category.size_label, category.badge].filter(Boolean).join(" | ");
  const count = `${category.count} ${category.count === 1 ? "fragrance" : "fragrances"}`;

  if (compact) {
    return (
      <Link href={categoryHref(category.slug)} className="card-glass lift flex min-h-[76px] items-center gap-3 p-2.5 pl-4 min-[420px]:pl-2.5 pr-3">
        <span className="relative hidden h-[64px] w-12 shrink-0 overflow-hidden rounded-[14px] bg-olive/25 min-[420px]:block">
          <Art category={category} priority={priority} sizes="56px" />
        </span>
        <span className="min-w-0">
          <span className="block truncate font-display text-xl font-medium leading-7 text-floral">{category.name}</span>
          <span className="block text-[10px] font-medium uppercase leading-4 tracking-[0.16em] text-bone">{facts}</span>
          <span className="block text-[12px] leading-5 text-bone/70">{count}</span>
        </span>
      </Link>
    );
  }

  return (
    <Link href={categoryHref(category.slug)} data-tilt className="card-glass lift group mt-6 block h-full p-2.5">
      <article className="flex h-full flex-col">
        <div className="fx-img relative z-10 -mt-8 aspect-[4/5] overflow-hidden rounded-[18px] border border-bone/15 bg-olive/25 shadow-[0_22px_40px_-18px_rgb(17_18_13/1)]">
          <Art category={category} priority={priority} sizes="(min-width: 768px) 33vw, 100vw" />
        </div>
        <div className="px-2.5 pb-3 pt-5">
          <p className="eyebrow">{facts}</p>
          <h3 className="mt-2 font-display text-[30px] font-medium leading-9 text-floral">{category.name}</h3>
          {category.description && <p className="mt-2 text-bone/80">{category.description}</p>}
          <p className="mt-3 text-[13px] leading-5 text-bone/70">
            {count}
            {category.families.length > 0 && ` | ${category.families.join(", ")}`}
          </p>
        </div>
      </article>
    </Link>
  );
}
