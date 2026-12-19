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

/** `index` numbers the sections after the hero (01, 02...); every other one gets the subtle olive band. */
function Section({ section, index }: { section: HomeSection; index: number }) {
  const tinted = index % 2 === 0;
  switch (section.kind) {
    case "hero":
      return <HomeHero section={section} />;
    case "products":
      return <ProductRail section={section} index={index} tinted={tinted} />;
    case "categories":
      return <CategoryTiles section={section} index={index} tinted={tinted} />;
    case "banners":
      return <BannerStrip section={section} />;
  }
}

export default async function Home() {
  const sections = await getHomepage();

  if (sections.length === 0) {
    return (
      <main className="container-lux section">
        <h1 className="display-xl">Wear Royalty</h1>
        <Link
          href="/shop"
          className="btn-primary mt-10"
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
      {sections.map((section, i) => (
        <Section key={section.key} section={section} index={i + (hasHero ? 0 : 1)} />
      ))}
    </main>
  );
}
