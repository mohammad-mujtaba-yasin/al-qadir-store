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

const small = "text-[13px] uppercase leading-5 tracking-[0.14em] text-gold";
const link = "text-cream/70 transition-colors hover:text-gold";

/** Support first: one number for Call and WhatsApp, email, reply and shipping times. */
export default function Footer({ site }: Props) {
  const { contact } = site;

  return (
    <footer className="relative overflow-hidden border-t border-gold/20">
      <div className="bg-pattern absolute inset-0 opacity-5" aria-hidden="true" />
      <div className="relative mx-auto grid max-w-7xl gap-10 px-5 py-16 md:grid-cols-12 md:px-8 md:py-24">
        <div className="md:col-span-5">
          <p className="font-serif text-xl font-semibold tracking-[0.2em] text-gold">AL QADIR</p>
          <p className="mt-4 font-serif text-[28px] font-semibold leading-9 text-cream">Wear Royalty</p>
          <p className="mt-3 max-w-sm text-cream/70">
            Pure, alcohol-free attar and bakhoor. Ships in 24-48 hours from {PICKUP_PINCODE}.
          </p>
        </div>

        <div className="md:col-span-4">
          <p className={small}>Support</p>
          <ul className="mt-5 space-y-3">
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

        <nav aria-label="Footer" className="grid grid-cols-2 gap-10 md:col-span-3">
          <div>
            <p className={small}>Shop</p>
            <ul className="mt-5 space-y-3">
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
            <ul className="mt-5 space-y-3">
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

      <div className="relative border-t border-gold/20">
        <p className="mx-auto max-w-7xl px-5 pb-40 pt-6 text-[13px] leading-5 text-cream/40 md:px-8">
          AL QADIR. Prepaid and cash on delivery across India.
        </p>
      </div>
    </footer>
  );
}
