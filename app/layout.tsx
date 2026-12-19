import type { Metadata, Viewport } from "next";
import { Jost, Playfair_Display } from "next/font/google";
import Analytics from "@/components/Analytics";
import CartHost from "@/components/cart/CartHost";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import SiteChrome from "@/components/SiteChrome";
import SmoothScroll from "@/components/SmoothScroll";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import { SUPPORT_EMAIL } from "@/lib/links";
import { jsonLdText, organizationJsonLd } from "@/lib/seo";
import { getSiteData } from "@/lib/site";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-playfair",
  display: "swap",
});

const jost = Jost({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jost",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://alqadir.in";
const title = "AL QADIR";
const description = "Wear Royalty. Pure 12ml attar and 50g bakhoor, alcohol-free.";
// Absolute production URL so shares always show the cover, even from a preview deploy.
const ogImage = { url: "https://alqadir.in/og-cover.jpg", width: 1200, height: 630, alt: "AL QADIR - Wear Royalty" };

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: "%s | AL QADIR" },
  description,
  openGraph: { title, description, siteName: title, type: "website", url: "/", locale: "en_IN", images: [ogImage] },
  twitter: { card: "summary_large_image", title, description, images: [ogImage] },
};

export const viewport: Viewport = { themeColor: "#0A0A0A", colorScheme: "dark" };

/** Header, footer and WhatsApp data come from the anon client (cached 1 hour), so pages stay static. */
export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const site = await getSiteData();

  return (
    <html lang="en" className={`${playfair.variable} ${jost.variable}`}>
      <body className="flex min-h-screen flex-col bg-ink font-sans text-base leading-[26px] text-cream antialiased">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdText(organizationJsonLd(site.contact, SUPPORT_EMAIL)) }} />
        <Analytics />
        <SmoothScroll />
        <SiteChrome>
          <Header site={site} />
        </SiteChrome>
        <div className="flex-1">{children}</div>
        <SiteChrome>
          <Footer site={site} />
          <WhatsAppFloat contact={site.contact} />
          <CartHost fees={site.fees} />
        </SiteChrome>
      </body>
    </html>
  );
}
