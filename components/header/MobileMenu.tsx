// Safe to restyle: classes and markup. Data: `site` from getSiteData (lib/site.ts), hrefs from lib/links.ts.
// Keep the useEffect: it locks scroll, traps focus and handles Escape for keyboard and screen readers.

"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { GIFTING_HREF, HELP_LINKS, categoryHref, displayPhone, familyHref, telLink, whatsappUrl } from "@/lib/links";
import type { SiteData } from "@/lib/links";

type Props = { site: SiteData };

const small = "text-[13px] uppercase leading-5 tracking-[0.14em]";
const bigLink = "block py-3 font-serif text-[28px] font-semibold leading-9 text-cream hover:text-gold";

/** Below lg: full-screen black drawer. Closes on Escape or any link; focus returns to the menu button. */
export default function MobileMenu({ site }: Props) {
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    const focusables = () => Array.from(panel.current?.querySelectorAll<HTMLElement>("a, button") ?? []);
    focusables()[0]?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") return setOpen(false);
      if (event.key !== "Tab") return;
      const items = focusables();
      const first = items[0];
      if (!panel.current?.contains(document.activeElement)) {
        event.preventDefault();
        return first?.focus();
      }
      const last = items[items.length - 1];
      const wrapTo = event.shiftKey ? (document.activeElement === first ? last : null) : document.activeElement === last ? first : null;
      if (!wrapTo) return;
      event.preventDefault();
      wrapTo.focus();
    };
    window.addEventListener("keydown", onKey);
    const button = opener.current;
    return () => {
      root.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
      button?.focus();
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        ref={opener}
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-label="Open menu"
        className="-ml-2.5 p-2.5 text-cream/80 hover:text-gold"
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
          className="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-ink"
        >
          <div className="flex items-center justify-between border-b border-gold/20 px-5 py-5">
            <span className="font-serif text-xl font-semibold tracking-[0.2em] text-gold">AL QADIR</span>
            <button type="button" onClick={close} aria-label="Close menu" className="-mr-2.5 p-2.5 text-cream/80 hover:text-gold">
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true">
                <path d="M5 5l14 14M19 5L5 19" />
              </svg>
            </button>
          </div>

          <nav aria-label="Mobile" className="px-5 py-10">
            <Link href="/shop" onClick={close} className={bigLink}>
              Shop all
            </Link>
            {site.categories.map((category) => (
              <Link key={category.slug} href={categoryHref(category.slug)} onClick={close} className={bigLink}>
                {category.name}
                <span className={`${small} ml-3 font-sans font-normal text-gold`}>{category.size_label}</span>
              </Link>
            ))}
            <Link href={GIFTING_HREF} onClick={close} className={bigLink}>
              Gifting
            </Link>

            {site.notes.length > 0 && (
              <div className="mt-8 border-t border-gold/20 pt-8">
                <p className={`${small} text-gold`}>Shop by Notes</p>
                <ul className="mt-4 flex flex-wrap gap-3">
                  {site.notes.map((family) => (
                    <li key={family}>
                      <Link
                        href={familyHref(family)}
                        onClick={close}
                        className="block rounded-full border border-gold/30 px-4 py-2 text-cream/80 hover:border-gold"
                      >
                        {family}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <ul className={`${small} mt-6 space-y-1 border-t border-gold/20 pt-6 text-cream/70`}>
              {HELP_LINKS.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} onClick={close} className="block py-3">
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
                className="rounded-full bg-gold px-8 py-4 text-center font-medium text-ink"
              >
                WhatsApp us
              </a>
              <a href={telLink(site.contact.phone)} className="rounded-full border border-gold/40 px-8 py-4 text-center text-cream">
                Call {displayPhone(site.contact.phone)}
              </a>
            </div>
          </nav>
        </div>
      )}
    </div>
  );
}
