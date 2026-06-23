import { z } from 'zod';

const passwordMin = 8;

export const registerSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string().min(passwordMin, `Password must be at least ${passwordMin} characters`),
  fullName: z.string().min(2, 'Full name is required').max(120),
  phone: z.string().max(30).optional(),
});

export const loginSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string().min(1, 'Password is required'),
});

export const refreshSchema = z.object({
  // The refresh token can also be sent via httpOnly cookie; body is a fallback.
  refreshToken: z.string().optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type RefreshInput = z.infer<typeof refreshSchema>;
