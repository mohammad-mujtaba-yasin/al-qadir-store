import { z } from "zod";

// Coupon code format, shared by the cart, the coupon API and the admin form. Pure zod (3.23.8 API).

export const couponCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9]{3,20}$/, "Codes are 3 to 20 letters or numbers");
