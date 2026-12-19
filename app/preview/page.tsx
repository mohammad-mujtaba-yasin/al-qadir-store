import type { Metadata } from "next";
import Bestsellers from "@/components/Bestsellers";
import Hero from "@/components/Hero";
import ShopList from "@/components/ShopList";
import { previewProducts } from "@/lib/preview-products";

export const metadata: Metadata = {
  title: "Preview",
  robots: { index: false, follow: false },
};

/** PART A UI with dummy data. No Supabase call. */
export default function PreviewPage() {
  const featured = previewProducts.find((p) => p.slug === "rooh-al-arab");

  return (
    <main>
      <header className="border-b border-bone/20">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 md:px-8">
          <span className="font-display text-xl font-semibold tracking-[0.2em] text-bone">AL QADIR</span>
          <span className="text-[13px] uppercase leading-5 tracking-[0.14em] text-floral/60">Preview</span>
        </div>
      </header>
      <Hero featured={featured} />
      <Bestsellers products={previewProducts} />
      <ShopList products={previewProducts} />
    </main>
  );
}
