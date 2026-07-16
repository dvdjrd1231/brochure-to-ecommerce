import { z } from "zod";

// Shared request schemas. Validated on the server for every mutating endpoint.

export const productInputSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(200),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(200)
    .regex(/^[a-z0-9-]+$/, "Slug may contain lowercase letters, numbers and dashes only"),
  description: z.string().trim().max(5000).default(""),
  priceCents: z.number().int().min(0),
  currency: z.string().length(3).default("USD"),
  imageUrl: z.string().url("Image URL must be a valid URL"),
  category: z.string().trim().max(100).optional().nullable(),
  stock: z.number().int().min(0).default(0),
  active: z.boolean().default(true),
});

export type ProductInput = z.infer<typeof productInputSchema>;

export const cartItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(1).max(99),
});

export const checkoutSchema = z.object({
  customer: z.object({
    name: z.string().trim().min(1, "Name is required").max(200),
    email: z.string().trim().email("A valid email is required"),
  }),
  shipping: z.object({
    line1: z.string().trim().min(1, "Address is required").max(200),
    line2: z.string().trim().max(200).optional().default(""),
    city: z.string().trim().min(1, "City is required").max(120),
    state: z.string().trim().max(120).optional().default(""),
    postalCode: z.string().trim().min(1, "Postal code is required").max(40),
    country: z.string().trim().min(1, "Country is required").max(120),
  }),
  items: z.array(cartItemSchema).min(1, "Your cart is empty"),
  card: z.object({
    number: z.string().trim().min(12).max(25),
    expMonth: z.number().int().min(1).max(12),
    expYear: z.number().int().min(2000).max(2100),
    cvc: z.string().trim().min(3).max(4),
    name: z.string().trim().min(1, "Cardholder name is required"),
  }),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

/** Turn a product name into a URL-safe slug. */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
