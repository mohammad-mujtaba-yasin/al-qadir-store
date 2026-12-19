// Safe to restyle: classes and markup. Data: one "banners" HomeSection from lib/homepage.ts (photos uploaded
// to the banners bucket in admin). Swipe on phones with CSS scroll-snap; no JavaScript; images lazy-load.

import Image from "next/image";
import Link from "next/link";
import type { Banner, HomeSection } from "@/lib/types";

type Props = { section: Extract<HomeSection, { kind: "banners" }> };

function BannerCard({ banner }: { banner: Banner }) {
  const body = (
    <div className="card-glass relative aspect-[16/9] overflow-hidden">
      <Image src={banner.image} alt={banner.title ?? ""} fill sizes="(min-width: 768px) 80vw, 100vw" className="object-cover" />
      {(banner.title || banner.subtitle) && (
        <div className="glass-card absolute inset-x-3 bottom-3 rounded-glass p-5 md:inset-x-4 md:bottom-4 md:p-6">
          {banner.title && <p className="font-display text-2xl font-medium leading-8 text-floral">{banner.title}</p>}
          {banner.subtitle && <p className="mt-1 text-[13px] leading-5 text-floral/70">{banner.subtitle}</p>}
        </div>
      )}
    </div>
  );
  return banner.href ? (
    // A banner photo with no title would leave the link nameless: fall back to its subtitle, then the brand.
    <Link href={banner.href} className="block" aria-label={banner.title ? undefined : banner.subtitle ?? "AL QADIR"}>
      {body}
    </Link>
  ) : (
    body
  );
}

export default function BannerStrip({ section }: Props) {
  return (
    <section aria-label={section.title ?? "Highlights"} className="container-lux section">
      {section.title && <h2 className="h2">{section.title}</h2>}
      <ul className={`no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto ${section.title ? "mt-12" : ""}`}>
        {section.banners.map((banner) => (
          <li key={banner.image} className="w-full shrink-0 snap-center md:w-4/5" data-reveal>
            <BannerCard banner={banner} />
          </li>
        ))}
      </ul>
    </section>
  );
}
