import { z } from 'zod';

export const addressSnapshotSchema = z.object({
  fullName: z.string().min(1),
  line1: z.string().min(1),
  line2: z.string().optional(),
  city: z.string().min(1),
  state: z.string().optional(),
  postalCode: z.string().min(1),
  country: z.string().min(2).default('US'),
  phone: z.string().optional(),
});

export const createOrderSchema = z.object({
  shippingAddress: addressSnapshotSchema,
  billingAddress: addressSnapshotSchema.optional(),
  warrantySelections: z
    .record(z.string(), z.object({ months: z.number().int().positive(), priceUsd: z.number().nonnegative() }))
    .optional(), // keyed by productId
  notes: z.string().max(2000).optional(),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(['PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED']),
  paymentStatus: z
    .enum(['PENDING', 'AUTHORIZED', 'PAID', 'FAILED', 'REFUNDED', 'PARTIALLY_REFUNDED'])
    .optional(),
  paymentRef: z.string().max(120).optional(),
  notes: z.string().max(2000).optional(),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
