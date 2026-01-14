import { z } from "zod";

// auth
export const signupSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(8).max(128),
});
export const loginSchema = signupSchema;

// products
export const createProductSchema = z.object({
  title: z.string().min(1).max(40),
  description: z.string().max(200).optional(),
  price: z.number().positive(),
  quantity: z.number().int().positive(),
  image_url: z.string().min(1),
});
export const patchProductSchema = createProductSchema.partial();

// orders
export const createOrderSchema = z.object({
  value: z.number().positive(),
  quantity: z.number().int().positive(),
  user_id: z.string().uuid().optional(),
  product_id: z.string().uuid(),
});
