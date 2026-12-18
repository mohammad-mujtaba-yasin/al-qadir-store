import { getActiveCategories, getActiveProducts } from "@/lib/catalog-server";
import type { Category, Product, ShopCategory } from "@/lib/types";
import type { CategoryRow, ProductWithCategory } from "@/lib/types-db";

// The one place DB rows become UI types (lib/types.ts). Server only: anon client, no cookies, cached 1 hour.
// Size, badge and shipping always come from the product's category row, never the product's own copy.

type CategoryFields = Pick<CategoryRow, "id" | "slug" | "name" | "size_label" | "badge" | "weight_kg" | "box">;

function toCategory(row: CategoryFields): Category {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    size_label: row.size_label,
    badge: row.badge,
    weight_kg: row.weight_kg,
    box: row.box ?? "",
  };
}

export function toProduct(row: ProductWithCategory): Product {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    price: row.price,
    mrp: row.mrp,
    notes: row.scent_notes.length > 0 ? row.scent_notes.join(", ") : row.short_description,
    image_url: row.images[0] ?? null,
    is_bestseller: row.is_bestseller,
    is_new_arrival: row.is_new_arrival,
    is_featured: row.is_featured,
    family: row.family,
    category: toCategory(row.category),
  };
}

/** Distinct non-empty values, case-insensitive ("Oud" and "oud" are one family); first spelling wins. */
function unique(values: (string | null)[]): string[] {
  const seen = new Map<string, string>();
  for (const value of values) if (value && !seen.has(value.toLowerCase())) seen.set(value.toLowerCase(), value);
  return Array.from(seen.values());
}

export type Shop = { categories: ShopCategory[]; products: Product[]; notes: string[] };

/** Active categories (sort_order) with their active products. A category with no products still shows. */
export async function getShop(): Promise<Shop> {
  const [categoryRows, productRows] = await Promise.all([getActiveCategories(), getActiveProducts()]);
  const products = productRows.map(toProduct);

  const categories = categoryRows.map((row) => {
    const own = products.filter((product) => product.category.id === row.id);
    return {
      ...toCategory(row),
      description: row.description,
      image_url: row.image_url,
      families: unique(own.map((product) => product.family ?? null)),
      count: own.length,
    };
  });

  return { categories, products, notes: unique(products.map((p) => p.family ?? null)).sort() };
}

export async function getShopCategory(slug: string) {
  const shop = await getShop();
  const category = shop.categories.find((item) => item.slug === slug);
  if (!category) return null;
  return { category, products: shop.products.filter((product) => product.category.id === category.id) };
}
