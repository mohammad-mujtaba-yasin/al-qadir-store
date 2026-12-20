// Safe to restyle: classes and markup. Data: `site` from getSiteData (lib/site.ts), hrefs from lib/links.ts.
// Keep useDrawerFocus: it locks scroll, traps focus and handles Escape for keyboard and screen readers.

"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useDrawerFocus } from "@/components/header/useDrawerFocus";
import { GIFTING_HREF, HELP_LINKS, SUPPORT_HOURS, categoryHref, displayPhone, familyHref, telLink, whatsappUrl } from "@/lib/links";
import type { SiteData } from "@/lib/links";

type Props = { site: SiteData };

const small = "text-[13px] uppercase leading-5 tracking-[0.14em]";
const bigLink =
  "flex min-h-11 items-baseline border-b border-bone/15 py-4 font-display text-[32px] font-medium leading-10 text-floral transition-colors hover:text-bone";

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
        className="btn-icon"
      >
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
          <path d="M4 8h16M4 16h11" />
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
          <div className="flex h-[var(--header-h)] items-center justify-between border-b border-bone/15 px-5">
            <span className="font-display text-[19px] font-semibold tracking-[0.18em] text-floral">AL QADIR</span>
            <button
              type="button"
              onClick={close}
              aria-label="Close menu"
              className="glass inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-[12px] font-medium uppercase tracking-[0.2em] text-floral"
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
                <span className={`${small} ml-auto pl-3 font-sans font-normal text-bone`}>{category.size_label}</span>
              </Link>
            ))}
            <Link href={GIFTING_HREF} onClick={close} className={bigLink}>
              Gifting
            </Link>

            {site.notes.length > 0 && (
              <div className="mt-10">
                <p className="eyebrow">Shop by Notes</p>
                <ul className="no-scrollbar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5">
                  {site.notes.map((family) => (
                    <li key={family}>
                      <Link
                        href={familyHref(family)}
                        onClick={close}
                        className="chip"
                      >
                        {family}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <ul className={`${small} mt-10 grid grid-cols-2 gap-x-4 border-t border-bone/15 pt-6 text-floral/70`}>
              {HELP_LINKS.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} onClick={close} className="flex min-h-11 items-center hover:text-bone">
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
                className="btn-primary"
              >
                WhatsApp us
              </a>
              <a href={telLink(site.contact.phone)} className="btn-outline">
                Call {displayPhone(site.contact.phone)}
              </a>
              <p className="pt-2 text-center text-[13px] leading-5 text-bone/85">WhatsApp support: {SUPPORT_HOURS}</p>
            </div>
          </nav>
        </div>
      )}
    </div>
  );
}
