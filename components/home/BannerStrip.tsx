// Safe to restyle: classes and markup. Data: one "banners" HomeSection from lib/homepage.ts (photos uploaded
// to the banners bucket in admin). Swipe on phones with CSS scroll-snap; no JavaScript; images lazy-load.

import Image from "next/image";
import Link from "next/link";
import type { Banner, HomeSection } from "@/lib/types";

type Props = { section: Extract<HomeSection, { kind: "banners" }> };

function BannerCard({ banner }: { banner: Banner }) {
  const body = (
    <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-gold/10 bg-card/25">
      <Image src={banner.image} alt={banner.title ?? ""} fill sizes="(min-width: 768px) 80vw, 100vw" className="object-cover" />
      {(banner.title || banner.subtitle) && (
        <div className="absolute inset-x-0 bottom-0 border-t border-gold/20 bg-ink/90 p-5 md:p-8">
          {banner.title && <p className="font-serif text-xl font-semibold leading-7 text-cream">{banner.title}</p>}
          {banner.subtitle && <p className="mt-1 text-[13px] leading-5 text-cream/70">{banner.subtitle}</p>}
        </div>
      )}
    </div>
  );
  return banner.href ? (
    <Link href={banner.href} className="block">
      {body}
    </Link>
  ) : (
    body
  );
}

export default function BannerStrip({ section }: Props) {
  return (
    <section aria-label={section.title ?? "Highlights"} className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
      {section.title && <h2 className="font-serif text-[28px] font-semibold leading-9 text-cream">{section.title}</h2>}
      <ul className={`no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto ${section.title ? "mt-10" : ""}`}>
        {section.banners.map((banner) => (
          <li key={banner.image} className="w-full shrink-0 snap-center md:w-4/5">
            <BannerCard banner={banner} />
          </li>
        ))}
      </ul>
    </section>
  );
}
