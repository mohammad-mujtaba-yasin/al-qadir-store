// Safe to restyle: classes and markup. Data: `site` from getSiteData (lib/site.ts), hrefs from lib/links.ts.
// Columns come from the categories table, so a new active category appears here by itself.

import Link from "next/link";
import { categoryHref, familyHref, GIFTING_HREF, type SiteData } from "@/lib/links";

type Props = { site: SiteData };

const small = "text-[13px] uppercase leading-5 tracking-[0.14em]";
const item = "text-cream/70 transition-colors hover:text-gold";
const column = "min-w-0 flex-1";

/**
 * Desktop only, no JavaScript: opens on hover, or while keyboard focus is inside (focus-visible, so a
 * mouse click never leaves it stuck open). "Shop" is a real link for touch screens.
 * The panel spans the sticky header (its positioned parent). Opacity + transform only.
 */
export default function MegaMenu({ site }: Props) {
  return (
    <div className="group flex h-full items-center">
      <Link href="/shop" aria-haspopup="true" className="nav-link h-full group-has-[:focus-visible]:text-gold">
        Shop
        <svg viewBox="0 0 12 12" className="ml-2 h-2.5 w-2.5 transition-transform duration-300 group-hover:rotate-180" fill="none" stroke="currentColor" aria-hidden="true">
          <path d="M2 4.5 6 8l4-3.5" />
        </svg>
      </Link>

      <div className="glass-drawer invisible absolute inset-x-0 top-full translate-y-2 border-b border-gold/15 opacity-0 transition-[opacity,transform,visibility] duration-300 group-has-[:focus-visible]:visible group-has-[:focus-visible]:translate-y-0 group-has-[:focus-visible]:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
        <div className="container-lux flex gap-6 py-14 xl:gap-10">
          <div className="w-64 shrink-0 border-r border-gold/15 pr-8 xl:w-80 xl:pr-10">
            <p className="ornament eyebrow">
              <span>AL QADIR</span>
            </p>
            <p className="mt-4 font-serif text-[28px] font-semibold leading-9 text-cream">Wear Royalty</p>
            <p className="text-muted mt-3">Pure, alcohol-free attar and bakhoor. Every scent under 1000.</p>
            <Link href="/shop" className="btn-ghost mt-8 px-6 py-3 text-[13px] uppercase tracking-[0.14em]">
              Shop all
            </Link>
          </div>

          {site.categories.map((category) => (
            <div key={category.slug} className={column}>
              <Link href={categoryHref(category.slug)} className="font-serif text-xl font-semibold text-cream hover:text-gold">
                {category.name}
              </Link>
              <p className={`${small} mt-2 text-gold`}>
                {[category.size_label, category.badge].filter(Boolean).join(" | ")}
              </p>
              <ul className="mt-6 space-y-3">
                {category.families.map((family) => (
                  <li key={family}>
                    <Link href={familyHref(family)} className={item}>
                      {family}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href={categoryHref(category.slug)} className={item}>
                    All {category.name}
                  </Link>
                </li>
              </ul>
            </div>
          ))}

          <div className={column}>
            <Link href={GIFTING_HREF} className="font-serif text-xl font-semibold text-cream hover:text-gold">
              Gifting
            </Link>
            <p className="text-muted mt-6">Attar and bakhoor for Eid, weddings and thank-yous.</p>
          </div>

          {site.notes.length > 0 && (
            <div className={column}>
              <p className="font-serif text-xl font-semibold text-cream">Shop by Notes</p>
              <ul className="mt-6 space-y-3">
                {site.notes.map((family) => (
                  <li key={family}>
                    <Link href={familyHref(family)} className={item}>
                      {family}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
