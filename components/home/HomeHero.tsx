// Safe to restyle: classes and markup. Data: one "hero" HomeSection from lib/homepage.ts (title, subtitle,
// image, button from the homepage_sections row; size and badge from the featured product's category).
// Five layers, back to front: ghost word, glows, arch photo, headline, floating glass card + chips.
// data-parallax / data-fade-out are read by ScrollFx (desktop only); no entrance animation, so the H1 and
// the one priority image paint first on 4G phones.

import Image from "next/image";
import Link from "next/link";
import BottleMark from "@/components/BottleMark";
import { formatINR, shapeFor } from "@/lib/catalog";
import { productHref } from "@/lib/links";
import { productPhoto } from "@/lib/product-photos";
import type { HomeSection } from "@/lib/types";

type Props = { section: Extract<HomeSection, { kind: "hero" }> };

/** The title's last word is set in Bone italic; the words themselves come straight from the DB row. */
function splitTitle(title: string) {
  const words = title.trim().split(/\s+/);
  return words.length > 1 ? { lead: words.slice(0, -1).join(" "), last: words[words.length - 1] } : { lead: title, last: "" };
}

export default function HomeHero({ section }: Props) {
  const { featured } = section;
  // Admin hero image first, else the featured product's edited photo (lib/product-photos.ts).
  const image = section.image ?? (featured ? productPhoto(featured.slug, featured.image_url) : null);
  const chips = featured ? [featured.category.size_label, featured.category.badge].filter((v): v is string => Boolean(v)) : [];
  const facts = chips.join(" | ");
  const { lead, last } = splitTitle(section.title);

  return (
    <section className="relative isolate overflow-hidden border-b border-bone/15">
      {/* 1. ghost word */}
      <div className="absolute inset-x-0 bottom-0 -z-20" aria-hidden="true">
        <p className="ghost-word text-center" data-parallax="0.06">
          AL QADIR
        </p>
      </div>
      {/* 2. glows + hairlines */}
      <div className="hero-glow absolute inset-0 -z-10" aria-hidden="true" />
      <div className="absolute inset-x-0 top-1/3 -z-10 h-px bg-bone/10" aria-hidden="true" />

      <div className="container-lux grid items-center gap-16 pb-24 pt-12 md:min-h-[calc(100svh-var(--header-h)-2.25rem)] md:grid-cols-[1.15fr_0.85fr] md:gap-16 md:py-20">
        {/* 4. headline */}
        <div className="relative z-10 min-w-0" data-fade-out>
          {facts && (
            <p className="eyebrow flex items-center gap-4">
              <span className="h-px w-10 bg-bone/40" aria-hidden="true" />
              {facts}
            </p>
          )}
          <h1 className="display-xl mt-6 break-words text-balance">
            {lead}
            {last && (
              <>
                {" "}
                <em className="font-display italic text-bone">{last}</em>
              </>
            )}
          </h1>
          {section.subtitle && <p className="mt-6 max-w-md text-bone/85 md:text-lg md:leading-8">{section.subtitle}</p>}
          <div className="mt-10 flex flex-wrap gap-3">
            {section.cta && (
              <Link href={section.cta.href} className="btn-primary">
                {section.cta.label}
              </Link>
            )}
            {section.cta?.href !== "/shop" && (
              <Link href="/shop" className="btn-outline">
                Shop all
              </Link>
            )}
          </div>
        </div>

        <figure className="relative mx-auto w-full max-w-[400px]">
          {/* 3. arch photo */}
          <div className="arch glass relative aspect-[4/5] p-2.5" data-parallax="0.1">
            <div className="arch relative h-full w-full overflow-hidden bg-olive/25">
              {image ? (
                <Image src={image} alt={featured?.name ?? section.title} fill priority sizes="(min-width: 768px) 400px, 90vw" className="object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <BottleMark shape={featured ? shapeFor(featured.category) : "bottle"} className="h-1/2 w-auto text-bone/70" />
                </div>
              )}
            </div>
          </div>

          {/* 5. floating glass chips + card */}
          {chips.length > 0 && (
            <div className="absolute -right-2 top-[18%] z-20 flex flex-col items-end gap-2 sm:-right-8" data-parallax="0.2">
              {chips.map((chip) => (
                <span key={chip} className="glass-chip">
                  {chip}
                </span>
              ))}
            </div>
          )}
          {featured && (
            <figcaption
              className="glass-card absolute -bottom-10 left-3 right-3 z-20 rounded-glass p-5 sm:-left-12 sm:right-auto sm:w-64"
              data-parallax="0.24"
            >
              <p className="eyebrow">Signature</p>
              <Link href={productHref(featured.slug)} className="mt-1 block py-1.5 font-display text-2xl font-medium leading-8 text-floral hover:text-bone">
                {featured.name}
              </Link>
              <p className="mt-2 text-base text-floral">{formatINR(featured.price)}</p>
            </figcaption>
          )}
        </figure>
      </div>
    </section>
  );
}
