// Safe to restyle: classes and markup. Data: `site` from getSiteData (lib/site.ts), hrefs from lib/links.ts.

import Link from "next/link";
import CartBadge from "@/components/cart/CartBadge";
import MegaMenu from "@/components/header/MegaMenu";
import MobileMenu from "@/components/header/MobileMenu";
import { categoryHref, GIFTING_HREF, type SiteData } from "@/lib/links";

type Props = { site: SiteData };

const navLink =
  "py-7 text-[13px] uppercase leading-5 tracking-[0.14em] text-cream/80 transition-colors hover:text-gold";

/** Site header. Desktop: mega-menu on hover or keyboard focus (CSS only). Mobile: drawer. */
export default function Header({ site }: Props) {
  return (
    <header className="sticky top-0 z-40 border-b border-gold/20 bg-ink">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-5 md:px-8">
        <MobileMenu site={site} />

        <Link
          href="/"
          className="py-5 font-serif text-xl font-semibold tracking-[0.2em] text-gold lg:py-0"
          aria-label="AL QADIR home"
        >
          AL QADIR
        </Link>

        <nav aria-label="Main" className="hidden flex-1 items-center justify-center gap-10 lg:flex">
          <MegaMenu site={site} />
          {site.categories.map((category) => (
            <Link key={category.slug} href={categoryHref(category.slug)} className={navLink}>
              {category.name}
            </Link>
          ))}
          <Link href={GIFTING_HREF} className={navLink}>
            Gifting
          </Link>
          <Link href="/about" className={navLink}>
            About
          </Link>
        </nav>

        <div className="flex items-center">
          <Link href="/wishlist" className="hidden p-2.5 text-cream/80 transition-colors hover:text-gold sm:block" aria-label="Wishlist">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true">
              <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />
            </svg>
          </Link>
          <Link href="/account" className="p-2.5 text-cream/80 transition-colors hover:text-gold" aria-label="Account">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
            </svg>
          </Link>
          <CartBadge />
        </div>
      </div>
    </header>
  );
}
