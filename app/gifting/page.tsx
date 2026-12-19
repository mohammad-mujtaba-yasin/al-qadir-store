import type { Metadata } from "next";
import ComingSoon from "@/components/ComingSoon";
import ProductGrid from "@/components/shop/ProductGrid";
import { GIFTING_CATEGORY_SLUG } from "@/lib/links";
import { getShopCategory } from "@/lib/shop";

export const metadata: Metadata = { title: "Gifting" };

// Static, refreshed every hour and after an admin save. Shows the gifting category (categories table,
// slug from lib/links.ts) as soon as an admin switches it on and gives it products; until then, a placeholder.
export const revalidate = 3600;

export default async function GiftingPage() {
  const found = await getShopCategory(GIFTING_CATEGORY_SLUG);
  if (!found || found.products.length === 0) {
    return (
      <ComingSoon
        eyebrow="Coming soon"
        title="Gifting"
        body="Boxed attar and bakhoor for Eid, weddings and thank-yous. Until then, message us on WhatsApp to plan a gift."
      />
    );
  }

  const { category, products } = found;
  return (
    <main className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
      <p className="text-[13px] uppercase leading-5 tracking-[0.14em] text-gold">
        {[category.size_label, category.badge].filter(Boolean).join(" | ") || "Gifting"}
      </p>
      <h1 className="mt-4 font-serif text-[40px] font-bold leading-[48px] tracking-[-0.01em] text-cream">{category.name}</h1>
      {category.description && <p className="mt-3 max-w-md text-cream/70">{category.description}</p>}
      <div className="mt-12 border-t border-gold/20 pt-10">
        <ProductGrid products={products} priorityFirst />
      </div>
    </main>
  );
}
