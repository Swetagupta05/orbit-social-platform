import { z } from 'zod';

export const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const postIdParamsSchema = z.object({
  id: z.string().regex(objectIdRegex, 'Invalid post ID format.'),
});

export const feedQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const createPostBodySchema = z.object({
  text: z
    .string()
    .optional()
    .default('')
    .transform((val) => val.trim())
    .refine((val) => val.length <= 2000, 'Post text cannot exceed 2000 characters.'),
});

export const createCommentSchema = z.object({
  text: z
    .string({ required_error: 'Comment text is required.' })
    .trim()
    .min(1, 'Comment cannot be empty.')
    .max(1000, 'Comment cannot exceed 1000 characters.'),
});
