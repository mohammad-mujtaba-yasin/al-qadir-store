// Safe to restyle: classes and markup. Data: one "hero" HomeSection from lib/homepage.ts (title, subtitle,
// image, button from the homepage_sections row; size and badge from the featured product's category).
// No animation here: the H1 and the one priority image must paint first on 4G phones.

import Image from "next/image";
import Link from "next/link";
import BottleMark from "@/components/BottleMark";
import { formatINR, shapeFor } from "@/lib/catalog";
import { productHref } from "@/lib/links";
import { productPhoto } from "@/lib/product-photos";
import type { HomeSection } from "@/lib/types";

type Props = { section: Extract<HomeSection, { kind: "hero" }> };

const small = "text-[13px] uppercase leading-5 tracking-[0.14em]";

export default function HomeHero({ section }: Props) {
  const { featured } = section;
  // Admin hero image first, else the featured product's edited photo (lib/product-photos.ts).
  const image = section.image ?? (featured ? productPhoto(featured.slug, featured.image_url) : null);
  const facts = featured ? [featured.category.size_label, featured.category.badge].filter(Boolean).join(" | ") : "";

  return (
    <section className="relative overflow-hidden border-b border-gold/15">
      <div className="bg-pattern absolute inset-0 opacity-5" aria-hidden="true" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 md:grid-cols-2 md:gap-[60px] md:px-8 md:py-24">
        <div className="min-w-0">
          {facts && <p className={`${small} text-gold`}>{facts}</p>}
          <h1 className="mt-4 break-words font-serif text-[40px] font-bold leading-[48px] tracking-[-0.01em] text-cream">
            {section.title}
          </h1>
          {section.subtitle && <p className="mt-5 max-w-md text-cream/70">{section.subtitle}</p>}
          {section.cta && (
            <Link
              href={section.cta.href}
              className="mt-8 inline-block rounded-full bg-cream px-8 py-4 font-medium text-ink transition-colors hover:bg-bone"
            >
              {section.cta.label}
            </Link>
          )}
        </div>

        <figure className="relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden rounded-2xl border border-gold/15 bg-card/25">
          {image ? (
            <Image src={image} alt={featured?.name ?? section.title} fill priority sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center">
              <BottleMark shape={featured ? shapeFor(featured.category) : "bottle"} className="h-1/2 w-auto text-gold/70" />
            </div>
          )}
          {featured && (
            <figcaption className="glass-card absolute inset-x-3 bottom-3 rounded-2xl p-5 md:inset-x-4 md:bottom-4 md:p-6">
              <p className={`${small} text-gold`}>Signature</p>
              <Link href={productHref(featured.slug)} className="mt-1 block font-serif text-2xl font-semibold leading-8 text-cream hover:text-goldlight">
                {featured.name}
              </Link>
              <p className="mt-1 text-cream/70">{formatINR(featured.price)}</p>
            </figcaption>
          )}
        </figure>
      </div>
    </section>
  );
}
