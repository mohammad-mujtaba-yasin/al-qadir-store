"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  categoryHref,
  displayPhone,
  familyHref,
  telLink,
  whatsappUrl,
  type SiteData,
} from "@/lib/links";

type Props = { site: SiteData };

const small = "text-[13px] uppercase leading-5 tracking-[0.14em]";
const bigLink = "block py-3 font-serif text-[28px] font-semibold leading-9 text-cream hover:text-gold";

/** Below lg: full-screen black drawer. Locks page scroll while open, closes on Escape or any link. */
export default function MobileMenu({ site }: Props) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    root.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label="Open menu"
        className="-ml-2 p-2 text-cream/80 hover:text-gold"
      >
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true">
          <path d="M3 7h18M3 12h18M3 17h12" />
        </svg>
      </button>

      {open && (
        <div
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          data-lenis-prevent
          className="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-ink"
        >
          <div className="flex items-center justify-between border-b border-gold/20 px-5 py-5">
            <span className="font-serif text-xl font-semibold tracking-[0.2em] text-gold">AL QADIR</span>
            <button type="button" onClick={close} aria-label="Close menu" className="-mr-2 p-2 text-cream/80 hover:text-gold">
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
            <Link href="/gifting" onClick={close} className={bigLink}>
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

            <ul className={`${small} mt-8 space-y-5 border-t border-gold/20 pt-8 text-cream/70`}>
              <li><Link href="/account" onClick={close}>Account</Link></li>
              <li><Link href="/track" onClick={close}>Track order</Link></li>
              <li><Link href="/about" onClick={close}>About</Link></li>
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
