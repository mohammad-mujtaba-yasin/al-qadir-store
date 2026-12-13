import type { Category, Product } from "@/lib/types";

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

export const formatINR = (amount: number) => inr.format(amount);

/** Flagged bestsellers, or the first products when none are flagged. */
export function pickBestsellers(products: Product[], limit = 4): Product[] {
  const flagged = products.filter((p) => p.is_bestseller);
  return (flagged.length > 0 ? flagged : products).slice(0, limit);
}

export function groupByCategory(products: Product[]): { category: Category; items: Product[] }[] {
  const groups = new Map<string, { category: Category; items: Product[] }>();
  for (const product of products) {
    const group = groups.get(product.category.id) ?? { category: product.category, items: [] };
    group.items.push(product);
    groups.set(product.category.id, group);
  }
  return Array.from(groups.values());
}

/** Bakhoor is sold by weight (50G), attar by volume (12ML). Used to pick the fallback artwork. */
export const shapeFor = (category: Category): "bottle" | "jar" =>
  category.size_label.toUpperCase().endsWith("G") ? "jar" : "bottle";
