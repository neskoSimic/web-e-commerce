import { z } from 'zod'

export const loginSchema = z.object({
  username: z
    .string()
    .min(2, 'Username must be at least 2 characters long.')
    .max(32, 'Username can be at most 32 characters long.'),

  password: z
    .string()
    .min(8, 'Password must be at least 8 characters long.')
    .max(128, 'Password can be at most 128 characters long.'),
})

export const registerSchema = loginSchema
  .extend({
    confirmPassword: z.string().min(8, 'Confirm password is required.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords are not the same.',
    path: ['confirmPassword'],
  })

export const productSchema = z.object({
  title: z.string().min(1, 'Title is required.').max(40, 'Title can have at most 40 characters.'),

  description: z
    .string()
    .max(200, 'Description can have at most 200 characters.')
    .optional()
    .or(z.literal('')),

  price: z
    .number({ invalid_type_error: 'Price must be a number.' })
    .gt(0, 'Price must be greater than 0.'),

  quantity: z
    .number({ invalid_type_error: 'Quantity must be a number.' })
    .int('Quantity must be an integer.')
    .gt(0, 'Quantity must be greater than 0.'),
})
export const editProductSchema = z.object({
  editedTitle: z
    .string()
    .min(1, 'Title is required.')
    .max(40, 'Title can have at most 40 characters.'),
})
