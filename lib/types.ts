// UI contract: what components receive. Built from DB rows in lib/shop.ts (the only mapping point),
// so a restyle never needs to know the database shape.

/** A categories table row. Size, badge and shipping data live here, never in a z.enum. */
export type Category = {
  id: string;
  slug: string;
  name: string;
  size_label: string;
  badge: string | null;
  weight_kg: number;
  box: string;
};

/** A category on /shop: its row plus what its active products add (scent families, count). */
export type ShopCategory = Category & {
  description: string | null;
  image_url: string | null;
  families: string[];
  count: number;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  price: number;
  notes: string | null;
  image_url: string | null;
  is_bestseller: boolean;
  family?: string | null;
  category: Category;
};

/** What the cart stores in localStorage. Price is always recalculated from the DB. */
export type CartItem = { id: string; qty: number };
