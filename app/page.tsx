import Link from "next/link";
import BannerStrip from "@/components/home/BannerStrip";
import CategoryTiles from "@/components/home/CategoryTiles";
import HomeHero from "@/components/home/HomeHero";
import ProductRail from "@/components/home/ProductRail";
import { getHomepage } from "@/lib/homepage";
import type { HomeSection } from "@/lib/types";

// Static, refreshed every hour and right after an admin save (revalidatePath in the admin API).
// Every section comes from homepage_sections: switch one off or reorder it in admin, no code change.
export const revalidate = 3600;

function Section({ section }: { section: HomeSection }) {
  switch (section.kind) {
    case "hero":
      return <HomeHero section={section} />;
    case "products":
      return <ProductRail section={section} />;
    case "categories":
      return <CategoryTiles section={section} />;
    case "banners":
      return <BannerStrip section={section} />;
  }
}

export default async function Home() {
  const sections = await getHomepage();

  if (sections.length === 0) {
    return (
      <main className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
        <h1 className="font-serif text-[40px] font-bold leading-[48px] tracking-[-0.01em] text-cream">Wear Royalty</h1>
        <Link
          href="/shop"
          className="mt-10 inline-block rounded-full bg-gold px-8 py-4 font-medium text-ink transition-colors hover:bg-goldlight"
        >
          Shop the collection
        </Link>
      </main>
    );
  }

  // The hero holds the page's only <h1>. Without an active hero, a visually hidden one keeps the outline right.
  const hasHero = sections.some((section) => section.kind === "hero");
  return (
    <main>
      {!hasHero && <h1 className="sr-only">AL QADIR</h1>}
      {sections.map((section) => (
        <Section key={section.key} section={section} />
      ))}
    </main>
  );
}
