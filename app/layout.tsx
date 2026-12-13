import type { Metadata } from "next";
import { Jost, Playfair_Display } from "next/font/google";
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

const title = "AL QADIR";
const description = "Wear Royalty";
const ogImage = { url: "/og-cover.jpg", width: 1200, height: 630, alt: "AL QADIR - Wear Royalty" };

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://alqadir.in"),
  title: { default: title, template: "%s | AL QADIR" },
  description,
  openGraph: { title, description, siteName: title, type: "website", images: [ogImage] },
  twitter: { card: "summary_large_image", title, description, images: [ogImage.url] },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${playfair.variable} ${jost.variable}`}>
      <body className="bg-ink font-sans text-base leading-[26px] text-cream antialiased">
        {children}
      </body>
    </html>
  );
}
