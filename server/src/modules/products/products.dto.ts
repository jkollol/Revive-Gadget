import { z } from 'zod';

const slugRegex = /^[a-z0-9-]+$/;

const baseProductFields = {
  name: z.string().min(2).max(160),
  slug: z
    .string()
    .min(2)
    .max(160)
    .regex(slugRegex, 'slug must be lowercase letters, numbers, and dashes only'),
  brand: z.string().min(1).max(80),
  model: z.string().min(1).max(80),
  category: z.string().min(1).max(60),
  description: z.string().min(1).max(5000),
  basePrice: z.number().nonnegative(),
  currency: z.string().length(3).default('USD'),
  images: z.array(z.string().url()).default([]),
  tags: z.array(z.string()).default([]),
  status: z.enum(['DRAFT', 'ACTIVE', 'ARCHIVED', 'OUT_OF_STOCK']).default('DRAFT'),
};

const newDetailSchema = z.object({
  sku: z.string().min(1).max(60),
  stockQuantity: z.number().int().nonnegative().default(0),
  reorderThreshold: z.number().int().nonnegative().default(5),
  msrp: z.number().nonnegative().optional(),
  warrantyMonths: z.number().int().nonnegative().default(12),
  warrantyOptions: z
    .array(
      z.object({
        months: z.number().int().positive(),
        priceUsd: z.number().nonnegative(),
      }),
    )
    .default([]),
  isFeatured: z.boolean().default(false),
});

const preownedDetailSchema = z.object({
  imeiOrSerial: z.string().min(4).max(40),
  conditionGrade: z.enum(['MINT', 'EXCELLENT', 'GOOD', 'FAIR']),
  conditionScore: z.number().min(0).max(10),
  originalRetail: z.number().positive(),
  currentPrice: z.number().positive().optional(), // engine computes if omitted
  gradedBy: z.string().optional(),
  gradingNotes: z.string().max(2000).optional(),
});

export const createProductSchema = z
  .discriminatedUnion('type', [
    z.object({
      ...baseProductFields,
      type: z.literal('NEW'),
      newDetail: newDetailSchema,
    }),
    z.object({
      ...baseProductFields,
      type: z.literal('PRE_OWNED'),
      preownedDetail: preownedDetailSchema,
    }),
  ]);

export const updateProductSchema = z.object({
  name: baseProductFields.name.optional(),
  brand: baseProductFields.brand.optional(),
  model: baseProductFields.model.optional(),
  category: baseProductFields.category.optional(),
  description: baseProductFields.description.optional(),
  basePrice: baseProductFields.basePrice.optional(),
  images: baseProductFields.images.optional(),
  tags: baseProductFields.tags.optional(),
  status: baseProductFields.status.optional(),
});

export const listProductsQuerySchema = z.object({
  type: z.enum(['NEW', 'PRE_OWNED']).optional(),
  category: z.string().optional(),
  brand: z.string().optional(),
  condition: z.enum(['MINT', 'EXCELLENT', 'GOOD', 'FAIR']).optional(),
  minPrice: z.coerce.number().nonnegative().optional(),
  maxPrice: z.coerce.number().nonnegative().optional(),
  q: z.string().optional(),
  sort: z
    .enum(['newest', 'price_asc', 'price_desc', 'name_asc'])
    .optional()
    .default('newest'),
  featured: z.enum(['true', 'false']).optional(),
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
});

export const addTestingRecordSchema = z.object({
  category: z.string().min(1).max(60),
  testName: z.string().min(1).max(120),
  result: z.enum(['PASS', 'WARN', 'FAIL', 'NOT_APPLICABLE']),
  measuredValue: z.string().max(120).optional(),
  notes: z.string().max(2000).optional(),
  testedBy: z.string().max(120).optional(),
});

export const repriceSchema = z.object({
  reason: z.string().max(120).optional(),
  marketSignal: z.number().min(-0.5).max(0.5).optional(),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type ListProductsQuery = z.infer<typeof listProductsQuerySchema>;
export type AddTestingRecordInput = z.infer<typeof addTestingRecordSchema>;
export type RepriceInput = z.infer<typeof repriceSchema>;
