// Safe to restyle: classes and markup. Data: `site` from getSiteData (lib/site.ts), hrefs from lib/links.ts.
// No Reveal here: framer-motion would load on every page just for the footer.

import Link from "next/link";
import {
  GIFTING_HREF,
  HELP_LINKS,
  PICKUP_PINCODE,
  SUPPORT_EMAIL,
  SUPPORT_HOURS,
  categoryHref,
  displayPhone,
  telLink,
  whatsappUrl,
  type SiteData,
} from "@/lib/links";

type Props = { site: SiteData };

const small = "eyebrow";
const link = "u-link inline-flex min-h-11 min-w-11 items-center text-bone/85 hover:text-floral";

/** Support first: Call and WhatsApp numbers, email, WhatsApp hours, reply and shipping times. */
export default function Footer({ site }: Props) {
  const { contact } = site;

  return (
    <footer className="relative overflow-hidden border-t border-bone/15">
      <div className="container-lux relative grid gap-5 pb-14 pt-20 md:grid-cols-12 md:gap-6 md:pb-20 md:pt-28">
        <div className="pb-6 md:col-span-4 md:pb-0 md:pr-4" data-reveal>
          <p className="eyebrow">AL QADIR</p>
          <p className="h1 mt-5">
            Wear <em className="italic text-bone">Royalty</em>
          </p>
          <p className="text-muted mt-4 max-w-sm">
            Pure, alcohol-free attar and bakhoor. Ships in 24-48 hours from {PICKUP_PINCODE}.
          </p>
        </div>

        <div className="card-glass p-6 md:col-span-4 md:p-8" data-reveal>
          <p className={small}>Support</p>
          <ul className="mt-5 space-y-1">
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
          <p className="mt-5 text-[13px] leading-5 text-bone/85">WhatsApp support: {SUPPORT_HOURS}</p>
          <p className="mt-2 text-[13px] leading-5 text-bone/70">We reply within 48 hours.</p>
        </div>

        <nav aria-label="Footer" className="card-glass grid grid-cols-2 gap-6 p-6 md:col-span-4 md:p-8" data-reveal>
          <div>
            <p className={small}>Shop</p>
            <ul className="mt-5 space-y-1">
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
            <ul className="mt-5 space-y-1">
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

      <div className="container-lux relative">
        <div className="hairline" />
        <p className="pt-6 text-[12px] uppercase leading-5 tracking-[0.18em] text-bone/70">
          AL QADIR. Prepaid and cash on delivery across India.
        </p>
      </div>
      {/* Big static word; the bottom padding keeps the floating buttons off the footer links. */}
      <div className="overflow-hidden pb-32 pt-6 md:pb-10" aria-hidden="true">
        <p className="ghost-word text-center leading-[0.85] [font-size:clamp(4rem,19vw,17rem)]" data-drift="80">
          AL QADIR
        </p>
      </div>
    </footer>
  );
}
