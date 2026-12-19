// Safe to restyle: classes and markup. Data: `site` from getSiteData (lib/site.ts), hrefs from lib/links.ts.
// No Reveal here: framer-motion would load on every page just for the footer.

import Link from "next/link";
import {
  GIFTING_HREF,
  HELP_LINKS,
  PICKUP_PINCODE,
  SUPPORT_EMAIL,
  categoryHref,
  displayPhone,
  telLink,
  whatsappUrl,
  type SiteData,
} from "@/lib/links";

type Props = { site: SiteData };

const small = "eyebrow";
const link = "inline-flex min-h-11 items-center text-cream/70 transition-colors hover:text-gold md:min-h-0";

/** Support first: one number for Call and WhatsApp, email, reply and shipping times. */
export default function Footer({ site }: Props) {
  const { contact } = site;

  return (
    <footer className="relative overflow-hidden border-t border-gold/15">
      <div className="bg-pattern absolute inset-0 opacity-5" aria-hidden="true" />
      <div className="container-lux section relative">
        <p className="ornament" aria-hidden="true">
          <svg viewBox="0 0 16 16" className="h-3 w-3" fill="currentColor">
            <path d="M8 0c.6 4.2 3.8 7.4 8 8-4.2.6-7.4 3.8-8 8-.6-4.2-3.8-7.4-8-8 4.2-.6 7.4-3.8 8-8Z" />
          </svg>
        </p>
      </div>
      <div className="container-lux relative grid gap-12 pb-16 md:grid-cols-12 md:gap-10 md:pb-24">
        <div className="md:col-span-5">
          <p className="font-serif text-xl font-semibold tracking-[0.24em] text-gold">AL QADIR</p>
          <p className="h1 mt-6">Wear Royalty</p>
          <p className="text-muted mt-4 max-w-sm">
            Pure, alcohol-free attar and bakhoor. Ships in 24-48 hours from {PICKUP_PINCODE}.
          </p>
        </div>

        <div className="md:col-span-4">
          <p className={small}>Support</p>
          <ul className="mt-5 space-y-1 md:space-y-3">
            <li>
              <a href={telLink(contact.phone)} className={link}>
                Call {displayPhone(contact.phone)}
              </a>
            </li>
            <li>
              <a href={whatsappUrl(contact)} target="_blank" rel="noopener noreferrer" className={link}>
                WhatsApp {displayPhone(contact.whatsapp)}
              </a>
            </li>
            <li>
              <a href={`mailto:${SUPPORT_EMAIL}`} className={`${link} break-all`}>
                {SUPPORT_EMAIL}
              </a>
            </li>
          </ul>
          <p className="mt-5 text-[13px] leading-5 text-cream/50">We reply within 48 hours.</p>
        </div>

        <nav aria-label="Footer" className="grid grid-cols-2 gap-6 md:col-span-3 md:gap-10">
          <div>
            <p className={small}>Shop</p>
            <ul className="mt-5 space-y-1 md:space-y-3">
              {site.categories.map((category) => (
                <li key={category.slug}>
                  <Link href={categoryHref(category.slug)} className={link}>
                    {category.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link href={GIFTING_HREF} className={link}>
                  Gifting
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className={small}>Help</p>
            <ul className="mt-5 space-y-1 md:space-y-3">
              {HELP_LINKS.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className={link}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </div>

      <div className="relative border-t border-gold/15">
        <p className="container-lux pb-40 pt-6 text-[13px] leading-5 text-cream/40">
          AL QADIR. Prepaid and cash on delivery across India.
        </p>
      </div>
    </footer>
  );
}
