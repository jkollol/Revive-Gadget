import { z } from 'zod';

export const updateUserSchema = z.object({
  fullName: z.string().min(2).max(120).optional(),
  phone: z.string().max(30).optional(),
});

export const upsertAddressSchema = z.object({
  id: z.string().optional(),
  label: z.string().min(1).max(40),
  line1: z.string().min(1).max(200),
  line2: z.string().max(200).optional(),
  city: z.string().min(1).max(120),
  state: z.string().max(60).optional(),
  postalCode: z.string().min(1).max(20),
  country: z.string().min(2).max(2).default('US'),
  isDefault: z.boolean().default(false),
});

export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type UpsertAddressInput = z.infer<typeof upsertAddressSchema>;
