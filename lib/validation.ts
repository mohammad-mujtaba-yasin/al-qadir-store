import { z } from "zod";

// Shared form rules (secure-standard): name min 3, phone 10 digit, pincode 6 digit, address min 10.
// Small and safe to import in client components. zod 3.23.8 API only.

export const phoneSchema = z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a 10 digit mobile number");
export const pincodeSchema = z.string().trim().regex(/^[1-9]\d{5}$/, "Enter a 6 digit pincode");
export const nameSchema = z.string().trim().min(3, "Enter at least 3 letters").max(60, "Keep it under 60 letters");
export const emailSchema = z.string().trim().toLowerCase().email("Enter a valid email");
export const otpSchema = z.string().trim().regex(/^\d{6,10}$/, "Enter the code from your email");
export const loginPasswordSchema = z.string().min(1, "Enter your password");
export const newPasswordSchema = z.string().min(8, "Use at least 8 characters").max(72, "Use at most 72 characters");

export const signupSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  phone: phoneSchema,
  password: newPasswordSchema,
});

export const profileSchema = z.object({ name: nameSchema, phone: phoneSchema });

export const addressSchema = z.object({
  name: nameSchema,
  phone: phoneSchema,
  address_line1: z.string().trim().min(10, "Enter at least 10 characters").max(200, "Keep it under 200 characters"),
  address_line2: z
    .string()
    .trim()
    .max(200, "Keep it under 200 characters")
    .optional()
    .transform((value) => value || null),
  city: z.string().trim().min(2, "Enter your city").max(60, "Keep it under 60 letters"),
  state: z.string().trim().min(2, "Enter your state").max(60, "Keep it under 60 letters"),
  pincode: pincodeSchema,
});

/** Same-site paths only (/account, /admin/customers). Anything else becomes /account. */
export const nextPathSchema = z
  .string()
  .regex(/^\/(?![/\\])\S*$/)
  .catch("/account");

export type SignupInput = z.infer<typeof signupSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type AddressInput = z.infer<typeof addressSchema>;
