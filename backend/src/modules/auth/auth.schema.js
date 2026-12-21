import { z } from 'zod';

export const signupSchema = z.object({
  username: z
    .string({ required_error: 'Username is required.' })
    .trim()
    .min(2, 'Username must be at least 2 characters.')
    .max(30, 'Username cannot exceed 30 characters.'),
  email: z
    .string({ required_error: 'Email is required.' })
    .trim()
    .toLowerCase()
    .email('Please provide a valid email address.'),
  password: z
    .string({ required_error: 'Password is required.' })
    .min(8, 'Password must be at least 8 characters.')
    .max(72, 'Password cannot exceed 72 characters.'),
});

export const loginSchema = z.object({
  email: z
    .string({ required_error: 'Email is required.' })
    .trim()
    .toLowerCase()
    .email('Please provide a valid email address.'),
  password: z
    .string({ required_error: 'Password is required.' })
    .min(1, 'Password is required.'),
});
