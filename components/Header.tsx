// Safe to restyle: classes and markup. Data: `site` from getSiteData (lib/site.ts), hrefs from lib/links.ts.
// Glass lives in globals.css (.glass-header): blur on mouse devices only, solid black on touch / low-end.

import Link from "next/link";
import CartBadge from "@/components/cart/CartBadge";
import MegaMenu from "@/components/header/MegaMenu";
import MobileMenu from "@/components/header/MobileMenu";
import { categoryHref, GIFTING_HREF, type SiteData } from "@/lib/links";

type Props = { site: SiteData };

/** Site header. Desktop: mega-menu on hover or keyboard focus (CSS only). Mobile: drawer. */
export default function Header({ site }: Props) {
  return (
    <header className="glass-header sticky top-0 z-40 border-b border-gold/15">
      <div className="container-lux flex h-[var(--header-h)] items-center justify-between gap-4 lg:gap-8">
        <div className="flex flex-1 items-center lg:flex-none">
          <MobileMenu site={site} />
          <Link
            href="/"
            className="ml-1 inline-flex min-h-11 items-center font-serif text-lg font-semibold tracking-[0.24em] text-gold transition-colors hover:text-goldlight sm:text-xl lg:ml-0"
            aria-label="AL QADIR home"
          >
            AL QADIR
          </Link>
        </div>

        <nav aria-label="Main" className="hidden h-full flex-1 items-center justify-center gap-10 lg:flex">
          <MegaMenu site={site} />
          {site.categories.map((category) => (
            <Link key={category.slug} href={categoryHref(category.slug)} className="nav-link">
              {category.name}
            </Link>
          ))}
          <Link href={GIFTING_HREF} className="nav-link">
            Gifting
          </Link>
          <Link href="/about" className="nav-link">
            About
          </Link>
        </nav>

        <div className="flex items-center justify-end gap-0.5 lg:gap-1">
          <Link href="/wishlist" className="btn-icon hidden sm:inline-flex" aria-label="Wishlist">
            <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true">
              <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />
            </svg>
          </Link>
          <Link href="/account" className="btn-icon" aria-label="Account">
            <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true">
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
