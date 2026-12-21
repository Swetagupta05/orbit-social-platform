import { z } from 'zod';

export const MAX_POST_TEXT_LENGTH = 2000;
export const MAX_COMMENT_TEXT_LENGTH = 1000;
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Please enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

export const signupSchema = z
  .object({
    username: z
      .string()
      .trim()
      .min(2, 'Username must be at least 2 characters.')
      .max(30, 'Username cannot exceed 30 characters.'),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email('Please enter a valid email address.'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters.')
      .max(72, 'Password cannot exceed 72 characters.'),
    confirmPassword: z.string().min(1, 'Please confirm your password.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export const commentSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, 'Please write a comment before posting.')
    .max(MAX_COMMENT_TEXT_LENGTH, `Comment cannot exceed ${MAX_COMMENT_TEXT_LENGTH} characters.`),
});

export const validateImageFile = (file) => {
  if (!file) return null;
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return 'Unsupported image format. Please choose a JPEG, PNG, WebP, or GIF image.';
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return 'Image exceeds the 5 MB file size limit.';
  }
  return null;
};
