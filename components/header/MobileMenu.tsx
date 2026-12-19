// Safe to restyle: classes and markup. Data: `site` from getSiteData (lib/site.ts), hrefs from lib/links.ts.
// Keep useDrawerFocus: it locks scroll, traps focus and handles Escape for keyboard and screen readers.

"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useDrawerFocus } from "@/components/header/useDrawerFocus";
import { GIFTING_HREF, HELP_LINKS, categoryHref, displayPhone, familyHref, telLink, whatsappUrl } from "@/lib/links";
import type { SiteData } from "@/lib/links";

type Props = { site: SiteData };

const small = "text-[13px] uppercase leading-5 tracking-[0.14em]";
const bigLink =
  "flex min-h-11 items-baseline border-b border-gold/10 py-4 font-serif text-[28px] font-semibold leading-9 text-cream transition-colors hover:text-gold";

/** Below lg: full-screen black drawer. Closes on Escape or any link; focus returns to the menu button. */
export default function MobileMenu({ site }: Props) {
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const close = () => setOpen(false);

  useDrawerFocus(open, panel, opener, close);

  return (
    <div className="lg:hidden">
      <button
        ref={opener}
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-label="Open menu"
        className="btn-icon -ml-3"
      >
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true">
          <path d="M3 7h18M3 12h18M3 17h12" />
        </svg>
      </button>

      {open && (
        <div
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          data-lenis-prevent
          className="glass-drawer anim-drawer-in fixed inset-0 z-50 overflow-y-auto overscroll-contain"
        >
          <div className="flex h-[var(--header-h)] items-center justify-between border-b border-gold/15 px-5">
            <span className="font-serif text-lg font-semibold tracking-[0.24em] text-gold">AL QADIR</span>
            <button
              type="button"
              onClick={close}
              aria-label="Close menu"
              className="-mr-3 inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-[13px] uppercase tracking-[0.14em] text-cream/80 hover:text-gold"
            >
              Close
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true">
                <path d="M5 5l14 14M19 5L5 19" />
              </svg>
            </button>
          </div>

          <nav aria-label="Mobile" className="px-5 pb-28 pt-6">
            <Link href="/shop" onClick={close} className={bigLink}>
              Shop all
            </Link>
            {site.categories.map((category) => (
              <Link key={category.slug} href={categoryHref(category.slug)} onClick={close} className={bigLink}>
                {category.name}
                <span className={`${small} ml-auto pl-3 font-sans font-normal text-gold`}>{category.size_label}</span>
              </Link>
            ))}
            <Link href={GIFTING_HREF} onClick={close} className={bigLink}>
              Gifting
            </Link>

            {site.notes.length > 0 && (
              <div className="mt-10">
                <p className={`${small} text-gold`}>Shop by Notes</p>
                <ul className="mt-4 flex flex-wrap gap-3">
                  {site.notes.map((family) => (
                    <li key={family}>
                      <Link
                        href={familyHref(family)}
                        onClick={close}
                        className="flex min-h-11 items-center rounded-full border border-gold/30 px-5 text-cream/80 hover:border-gold hover:text-gold"
                      >
                        {family}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <ul className={`${small} mt-10 grid grid-cols-2 gap-x-4 border-t border-gold/15 pt-6 text-cream/70`}>
              {HELP_LINKS.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} onClick={close} className="flex min-h-11 items-center hover:text-gold">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-10 flex flex-col gap-3">
              <a
                href={whatsappUrl(site.contact)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold"
              >
                WhatsApp us
              </a>
              <a href={telLink(site.contact.phone)} className="btn-ghost">
                Call {displayPhone(site.contact.phone)}
              </a>
            </div>
          </nav>
        </div>
      )}
    </div>
  );
}
