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
  is_new_arrival?: boolean;
  is_featured?: boolean;
  family?: string | null;
  /** Crossed-out list price; shown only when higher than price. */
  mrp?: number;
  category: Category;
};

/** Shown on the product page. No reviewer identity: only a "verified buyer" flag. */
export type Review = {
  id: string;
  rating: number;
  title: string | null;
  comment: string | null;
  verified: boolean;
  created_at: string;
};

/** Future sizes of one product. Empty today: products.price is the price. */
export type Variant = { id: string; name: string; price: number; mrp: number; inStock: boolean; isDefault: boolean };

/** Stock as a hint only; the exact count never leaves the server. */
export type StockHint = { state: "in" | "low" | "out"; label: string };

export type ProductDetail = Product & {
  mrp: number;
  short_description: string | null;
  description: string | null;
  scent_notes: string[];
  images: string[];
  rating_avg: number;
  rating_count: number;
  stock: StockHint;
  variants: Variant[];
  reviews: Review[];
};

/** What the cart stores in localStorage. Price is always recalculated from the DB. */
export type CartItem = { id: string; qty: number };

/** Homepage: one entry per active homepage_sections row, in sort_order. Built in lib/homepage.ts. */
export type HomeLink = { label: string; href: string };
export type Banner = { image: string; title: string | null; subtitle: string | null; href: string | null };
export type HomeSection =
  | { kind: "hero"; key: string; title: string; subtitle: string | null; image: string | null; cta: HomeLink | null; featured: Product | null }
  | { kind: "products"; key: string; title: string; subtitle: string | null; link: HomeLink | null; products: Product[] }
  | { kind: "categories"; key: string; title: string; subtitle: string | null; categories: ShopCategory[] }
  | { kind: "banners"; key: string; title: string | null; banners: Banner[] };

/** One priced cart line. Built on the server from the DB (lib/cart-pricing.ts), never from the browser. */
export type CartLine = {
  id: string;
  slug: string;
  name: string;
  image_url: string | null;
  size_label: string;
  badge: string | null;
  shape: "bottle" | "jar";
  price: number;
  mrp: number;
  qty: number;
  lineTotal: number;
  stock: StockHint;
};
export type CouponResult = { code: string; ok: boolean; discount: number; message: string };
/** The whole cart as the server prices it. `removed` = ids that are hidden, gone or sold out. */
export type CartQuote = {
  lines: CartLine[];
  removed: string[];
  subtotal: number;
  discount: number;
  shipping: number;
  freeShippingGap: number;
  /** COD fee, only when the quote was asked for cash on delivery. */
  codFee: number;
  total: number;
  coupon: CouponResult | null;
};

/** Orders as the customer sees them (lib/orders.ts maps DB rows). Track shows the same minus the address. */
export type TimelineStep = { key: string; label: string; done: boolean; current: boolean };
export type OrderItemView = { product_id: string | null; slug: string | null; name: string; qty: number; price: number; lineTotal: number };
export type OrderView = {
  order_number: string;
  placed_at: string;
  status: string;
  status_label: string;
  payment_method: "prepaid" | "cod";
  payment_label: string;
  items: OrderItemView[];
  subtotal: number;
  discount: number;
  shipping_fee: number;
  cod_fee: number;
  total: number;
  coupon_code: string | null;
  timeline: TimelineStep[];
  shipping: { courier: string | null; awb: string | null; tracking_url: string | null };
  /** Owner view only; null on the public /track page. */
  address: { name: string; phone: string; email: string; lines: string[] } | null;
};
