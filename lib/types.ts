/** A categories table row. Size, badge and shipping data live here, never in a z.enum. */
export type Category = {
  id: string;
  slug: string;
  name: string;
  size_label: string;
  badge: string;
  weight_kg: number;
  box: string;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  price: number;
  notes: string | null;
  image_url: string | null;
  is_bestseller: boolean;
  category: Category;
};

/** What the cart stores in localStorage. Price is always recalculated from the DB. */
export type CartItem = { id: string; qty: number };
