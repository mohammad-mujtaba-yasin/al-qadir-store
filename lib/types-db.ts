import { z } from "zod";

// Row shapes of docs/schema.sql for the public catalog and content tables. zod 3.23.8 API only.
// Customer, order, review, coupon and admin rows live in lib/types-db-orders.ts.
// Parse every Supabase result with these before use.

export const uuid = z.string().uuid();
export const money = z.number().int().nonnegative(); // whole INR
export const decimal = z.coerce.number(); // Postgres numeric
export const timestamp = z.string();
export const optionalText = z.string().nullable();
export const timestamps = { created_at: timestamp, updated_at: timestamp };

export const phoneSchema = z.string().regex(/^[6-9]\d{9}$/, "Enter a 10 digit mobile number");
export const pincodeSchema = z.string().regex(/^[1-9]\d{5}$/, "Enter a 6 digit pincode");

export const categoryRowSchema = z.object({
  id: uuid,
  name: z.string(),
  slug: z.string(),
  description: optionalText,
  image_url: optionalText,
  size_label: z.string(),
  badge: optionalText,
  weight_kg: decimal,
  box: optionalText,
  sort_order: z.number().int(),
  is_active: z.boolean(),
  ...timestamps,
});

export const productRowSchema = z.object({
  id: uuid,
  name: z.string(),
  slug: z.string(),
  category_id: uuid,
  short_description: optionalText,
  description: optionalText,
  price: money,
  mrp: money,
  size_label: z.string(),
  scent_notes: z.array(z.string()),
  family: optionalText,
  badge: optionalText,
  images: z.array(z.string()),
  stock_qty: z.number().int(),
  weight_kg: decimal,
  length_cm: decimal,
  breadth_cm: decimal,
  height_cm: decimal,
  is_free_shipping: z.boolean(),
  shipping_fee_override: money.nullable(),
  is_active: z.boolean(),
  is_featured: z.boolean(),
  is_bestseller: z.boolean(),
  is_new_arrival: z.boolean(),
  rating_avg: decimal,
  rating_count: z.number().int(),
  sort_order: z.number().int(),
  ...timestamps,
});

/** Product joined with its category. Size, badge and shipping box are read from the category. */
export const productWithCategorySchema = productRowSchema.extend({
  category: categoryRowSchema.pick({
    id: true,
    slug: true,
    name: true,
    size_label: true,
    badge: true,
    weight_kg: true,
    box: true,
  }),
});

export const productVariantRowSchema = z.object({
  id: uuid,
  product_id: uuid,
  name: z.string(),
  sku: z.string(),
  price: money,
  mrp: money,
  stock_qty: z.number().int(),
  is_default: z.boolean(),
  is_active: z.boolean(),
  ...timestamps,
});

export const productImageRowSchema = z.object({
  id: uuid,
  product_id: uuid,
  url: z.string(),
  alt: optionalText,
  sort_order: z.number().int(),
  is_active: z.boolean(),
  ...timestamps,
});

export const homepageSectionRowSchema = z.object({
  id: uuid,
  key: z.string(),
  type: z.string(),
  title: optionalText,
  subtitle: optionalText,
  image_url: optionalText,
  link_url: optionalText,
  sort_order: z.number().int(),
  is_active: z.boolean(),
  payload: z.record(z.unknown()),
  ...timestamps,
});

export const pageRowSchema = z.object({
  slug: z.string(),
  title: z.string(),
  content: optionalText,
  content_json: z.record(z.unknown()),
  is_active: z.boolean(),
  ...timestamps,
});

export const settingRowSchema = z.object({ key: z.string(), value: z.string(), ...timestamps });

export type CategoryRow = z.infer<typeof categoryRowSchema>;
export type ProductRow = z.infer<typeof productRowSchema>;
export type ProductWithCategory = z.infer<typeof productWithCategorySchema>;
export type ProductVariantRow = z.infer<typeof productVariantRowSchema>;
export type ProductImageRow = z.infer<typeof productImageRowSchema>;
export type HomepageSectionRow = z.infer<typeof homepageSectionRowSchema>;
export type PageRow = z.infer<typeof pageRowSchema>;
export type SettingRow = z.infer<typeof settingRowSchema>;
