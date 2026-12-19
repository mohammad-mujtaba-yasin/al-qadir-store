import { z } from "zod";
import { money, optionalText, timestamp, timestamps, uuid } from "@/lib/types-db";
import { phoneSchema, pincodeSchema } from "@/lib/validation";

// Row shapes of docs/schema.sql for customers, orders, reviews, coupons and admins. zod 3.23.8 API only.
// These tables are written only by app/api/**/route.ts (service_role) or by the owner under RLS.

export const paymentMethodSchema = z.enum(["prepaid", "cod"]);
export const paymentStatusSchema = z.enum(["pending", "paid", "failed", "refunded"]);
export const orderStatusSchema = z.enum([
  "placed",
  "packed",
  "shipped",
  "out_for_delivery",
  "delivered",
  "cancelled",
]);

export const profileRowSchema = z.object({
  id: uuid,
  name: optionalText,
  phone: phoneSchema.nullable(),
  email: optionalText,
  ...timestamps,
});

export const addressRowSchema = z.object({
  id: uuid,
  user_id: uuid,
  name: z.string(),
  phone: phoneSchema,
  address_line1: z.string(),
  address_line2: optionalText,
  city: z.string(),
  state: z.string(),
  pincode: pincodeSchema,
  is_default: z.boolean(),
  ...timestamps,
});

export const orderRowSchema = z.object({
  id: uuid,
  order_number: z.string(),
  user_id: uuid.nullable(),
  name: z.string(),
  phone: phoneSchema,
  email: z.string(),
  address_line1: z.string(),
  address_line2: optionalText,
  city: z.string(),
  state: z.string(),
  pincode: pincodeSchema,
  subtotal: money,
  shipping_fee: money,
  cod_fee: money,
  discount: money,
  total: money,
  payment_method: paymentMethodSchema,
  payment_status: paymentStatusSchema,
  razorpay_order_id: optionalText,
  razorpay_payment_id: optionalText,
  order_status: orderStatusSchema,
  awb: optionalText,
  courier_name: optionalText,
  tracking_url: optionalText,
  shiprocket_order_id: optionalText,
  shipment_id: optionalText,
  invoice_url: optionalText,
  notes: optionalText,
  ...timestamps,
});

export const orderItemRowSchema = z.object({
  id: uuid,
  order_id: uuid,
  product_id: uuid.nullable(),
  variant_id: uuid.nullable(),
  qty: z.number().int().positive(),
  price_at_purchase: money,
  name_snapshot: z.string(),
  ...timestamps,
});

export const reviewRowSchema = z.object({
  id: uuid,
  product_id: uuid,
  user_id: uuid.nullable(),
  order_id: uuid.nullable(),
  rating: z.number().int().min(1).max(5),
  title: optionalText,
  comment: optionalText,
  image_url: optionalText,
  is_approved: z.boolean(),
  ...timestamps,
});

export const wishlistRowSchema = z.object({ user_id: uuid, product_id: uuid, ...timestamps });

export const couponRowSchema = z.object({
  id: uuid,
  code: z.string(),
  discount_type: z.enum(["percent", "flat"]),
  discount_value: z.number().int().positive(),
  min_order: money,
  max_discount: money.nullable(),
  is_active: z.boolean(),
  starts_at: timestamp.nullable(),
  ends_at: timestamp.nullable(),
  usage_limit: z.number().int().nullable().optional(), // docs/migration-day8.sql
  used_count: z.number().int().default(0),
  ...timestamps,
});

export const adminRowSchema = z.object({ id: uuid, email: z.string(), ...timestamps });

export type PaymentMethod = z.infer<typeof paymentMethodSchema>;
export type PaymentStatus = z.infer<typeof paymentStatusSchema>;
export type OrderStatus = z.infer<typeof orderStatusSchema>;
export type ProfileRow = z.infer<typeof profileRowSchema>;
export type AddressRow = z.infer<typeof addressRowSchema>;
export type OrderRow = z.infer<typeof orderRowSchema>;
export type OrderItemRow = z.infer<typeof orderItemRowSchema>;
export type ReviewRow = z.infer<typeof reviewRowSchema>;
export type WishlistRow = z.infer<typeof wishlistRowSchema>;
export type CouponRow = z.infer<typeof couponRowSchema>;
export type AdminRow = z.infer<typeof adminRowSchema>;
