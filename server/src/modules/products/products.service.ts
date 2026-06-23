import { Prisma, ProductType, ProductStatus, ConditionGrade } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { toDecimal, toNumber } from '../../utils/money';
import { badRequest, conflict, notFound } from '../../utils/errors';
import { parsePagination, paginatedResult } from '../../utils/pagination';
import { repricePreowned } from '../../services/pricingEngine';
import type {
  CreateProductInput,
  ListProductsQuery,
  UpdateProductInput,
  AddTestingRecordInput,
} from './products.dto';

const productDetailInclude = {
  newDetail: true,
  preownedDetail: true,
} as const;

export async function listProducts(rawQuery: ListProductsQuery) {
  const { page, limit, skip, take } = parsePagination(rawQuery as unknown as Record<string, unknown>);

  const where: Prisma.ProductWhereInput = { status: 'ACTIVE' };

  if (rawQuery.type) where.type = rawQuery.type;
  if (rawQuery.category) where.category = rawQuery.category;
  if (rawQuery.brand) where.brand = { equals: rawQuery.brand, mode: 'insensitive' };
  if (rawQuery.q) {
    where.OR = [
      { name: { contains: rawQuery.q, mode: 'insensitive' } },
      { description: { contains: rawQuery.q, mode: 'insensitive' } },
      { tags: { hasSome: [rawQuery.q] } },
    ];
  }
  if (rawQuery.featured === 'true') {
    where.newDetail = { isFeatured: true };
  }

  // Price filters operate on the *effective* price: basePrice for new,
  // preownedDetail.currentPrice for pre-owned.
  if (rawQuery.minPrice !== undefined || rawQuery.maxPrice !== undefined) {
    const min = rawQuery.minPrice ?? 0;
    const max = rawQuery.maxPrice ?? Number.MAX_SAFE_INTEGER;
    where.OR = [
      { type: 'NEW', basePrice: { gte: toDecimal(min), lte: toDecimal(max) } },
      {
        type: 'PRE_OWNED',
        preownedDetail: { currentPrice: { gte: toDecimal(min), lte: toDecimal(max) } },
      },
    ];
  }

  if (rawQuery.condition) {
    where.type = 'PRE_OWNED';
    where.preownedDetail = {
      ...(where.preownedDetail as Prisma.PreownedProductDetailWhereInput | undefined),
      conditionGrade: rawQuery.condition as ConditionGrade,
    };
  }

  const orderBy: Prisma.ProductOrderByWithRelationInput = {
    newest: { createdAt: 'desc' },
    price_asc: { basePrice: 'asc' },
    price_desc: { basePrice: 'desc' },
    name_asc: { name: 'asc' },
  }[rawQuery.sort];

  const [rows, total] = await prisma.$transaction([
    prisma.product.findMany({
      where,
      include: productDetailInclude,
      orderBy,
      skip,
      take,
    }),
    prisma.product.count({ where }),
  ]);

  return paginatedResult(serializeMany(rows), total, page, limit);
}

export async function getProductBySlug(slug: string) {
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      ...productDetailInclude,
      testingRecords: { orderBy: { testedAt: 'desc' } },
      priceHistory: { orderBy: { changedAt: 'desc' }, take: 10 },
    },
  });
  if (!product) throw notFound('Product not found');
  return serializeOne(product);
}

export async function getProductById(id: string) {
  const product = await prisma.product.findUnique({
    where: { id },
    include: productDetailInclude,
  });
  if (!product) throw notFound('Product not found');
  return serializeOne(product);
}

export async function createProduct(input: CreateProductInput, actorId: string) {
  if (input.type === 'NEW') {
    return serializeOne(
      await prisma.product.create({
        data: {
          type: 'NEW',
          status: input.status as ProductStatus,
          name: input.name,
          slug: input.slug,
          brand: input.brand,
          model: input.model,
          category: input.category,
          description: input.description,
          basePrice: toDecimal(input.basePrice),
          currency: input.currency,
          images: input.images,
          tags: input.tags,
          newDetail: {
            create: {
              sku: input.newDetail.sku,
              stockQuantity: input.newDetail.stockQuantity,
              reorderThreshold: input.newDetail.reorderThreshold,
              msrp: input.newDetail.msrp ? toDecimal(input.newDetail.msrp) : undefined,
              warrantyMonths: input.newDetail.warrantyMonths,
              warrantyOptions: input.newDetail.warrantyOptions,
              isFeatured: input.newDetail.isFeatured,
            },
          },
        },
        include: productDetailInclude,
      }),
    );
  }

  // PRE_OWNED
  const existing = await prisma.preownedProductDetail.findUnique({
    where: { imeiOrSerial: input.preownedDetail.imeiOrSerial },
    select: { productId: true },
  });
  if (existing) throw conflict('IMEI/serial already registered');

  // Current price: explicit, else run the engine to derive it.
  let currentPrice = input.preownedDetail.currentPrice;
  if (currentPrice === undefined) {
    // Quick rule-based estimate without persisting history yet.
    const conditionFactor = 0.1 + (clamp01(input.preownedDetail.conditionScore) / 10) * 0.8;
    currentPrice = Math.round(input.preownedDetail.originalRetail * conditionFactor * 100) / 100;
  }

  const created = await prisma.product.create({
    data: {
      type: 'PRE_OWNED',
      status: input.status as ProductStatus,
      name: input.name,
      slug: input.slug,
      brand: input.brand,
      model: input.model,
      category: input.category,
      description: input.description,
      basePrice: toDecimal(currentPrice),
      currency: input.currency,
      images: input.images,
      tags: input.tags,
      preownedDetail: {
        create: {
          imeiOrSerial: input.preownedDetail.imeiOrSerial,
          conditionGrade: input.preownedDetail.conditionGrade as ConditionGrade,
          conditionScore: input.preownedDetail.conditionScore,
          originalRetail: toDecimal(input.preownedDetail.originalRetail),
          currentPrice: toDecimal(currentPrice),
          depreciationFactor: currentPrice / input.preownedDetail.originalRetail,
          gradedBy: input.preownedDetail.gradedBy,
          gradingNotes: input.preownedDetail.gradingNotes,
          gradedAt: new Date(),
        },
      },
    },
    include: productDetailInclude,
  });

  // Seed a baseline price-history entry so the audit trail starts clean.
  await prisma.priceHistory.create({
    data: {
      productId: created.id,
      previousPrice: toDecimal(currentPrice),
      newPrice: toDecimal(currentPrice),
      reason: 'initial_grading',
      changedBy: actorId,
    },
  });

  return serializeOne(created);
}

export async function updateProduct(id: string, input: UpdateProductInput) {
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) throw notFound('Product not found');

  const data: Prisma.ProductUpdateInput = {};
  if (input.name !== undefined) data.name = input.name;
  if (input.brand !== undefined) data.brand = input.brand;
  if (input.model !== undefined) data.model = input.model;
  if (input.category !== undefined) data.category = input.category;
  if (input.description !== undefined) data.description = input.description;
  if (input.images !== undefined) data.images = input.images;
  if (input.tags !== undefined) data.tags = input.tags;
  if (input.status !== undefined) data.status = input.status as ProductStatus;
  if (input.basePrice !== undefined) {
    if (existing.type === 'PRE_OWNED') {
      throw badRequest('Use the reprice endpoint to change a pre-owned price');
    }
    data.basePrice = toDecimal(input.basePrice);
  }

  const updated = await prisma.product.update({
    where: { id },
    data,
    include: productDetailInclude,
  });
  return serializeOne(updated);
}

export async function archiveProduct(id: string) {
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) throw notFound('Product not found');
  const updated = await prisma.product.update({
    where: { id },
    data: { status: 'ARCHIVED' },
    include: productDetailInclude,
  });
  return serializeOne(updated);
}

export async function listCategories() {
  const rows = await prisma.product.groupBy({
    by: ['category'],
    where: { status: 'ACTIVE' },
    _count: { _all: true },
    orderBy: { category: 'asc' },
  });
  return rows.map((r) => ({ category: r.category, count: r._count._all }));
}

// ---------- Testing history ----------

export async function getTestingHistory(productId: string) {
  await ensureExists(productId);
  const records = await prisma.testingRecord.findMany({
    where: { productId },
    orderBy: { testedAt: 'desc' },
  });
  return records;
}

export async function addTestingRecord(
  productId: string,
  input: AddTestingRecordInput,
) {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: { preownedDetail: true },
  });
  if (!product) throw notFound('Product not found');
  if (product.type !== 'PRE_OWNED' || !product.preownedDetail) {
    throw badRequest('Testing records only apply to pre-owned products');
  }
  return prisma.testingRecord.create({
    data: {
      productId,
      category: input.category,
      testName: input.testName,
      result: input.result,
      measuredValue: input.measuredValue,
      notes: input.notes,
      testedBy: input.testedBy,
    },
  });
}

// ---------- Pricing ----------

export async function getPriceHistory(productId: string) {
  await ensureExists(productId);
  return prisma.priceHistory.findMany({
    where: { productId },
    orderBy: { changedAt: 'desc' },
    take: 50,
  });
}

export async function reprice(
  productId: string,
  opts: { reason?: string; marketSignal?: number; changedBy?: string },
) {
  return repricePreowned({
    productId,
    reason: opts.reason,
    marketSignal: opts.marketSignal,
    changedBy: opts.changedBy,
  });
}

// ---------- Stock helpers (used by cart/order services) ----------

export async function assertOrderable(productId: string, quantity: number) {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: productDetailInclude,
  });
  if (!product || product.status !== 'ACTIVE') {
    throw badRequest(`Product ${productId} is not available`);
  }
  if (product.type === 'NEW') {
    const stock = product.newDetail?.stockQuantity ?? 0;
    if (quantity > stock) {
      throw badRequest(`Only ${stock} units in stock for ${product.name}`);
    }
  } else {
    if (product.preownedDetail?.isSold) {
      throw badRequest(`${product.name} has already been sold`);
    }
    if (quantity !== 1) {
      throw badRequest('Pre-owned units are unique — quantity must be 1');
    }
  }
  return product;
}

export async function effectivePrice(product: {
  type: ProductType;
  basePrice: Prisma.Decimal;
  preownedDetail: { currentPrice: Prisma.Decimal } | null;
}): Promise<number> {
  if (product.type === 'PRE_OWNED' && product.preownedDetail) {
    return toNumber(product.preownedDetail.currentPrice);
  }
  return toNumber(product.basePrice);
}

// ---------- Serialization ----------

type FullProduct = Prisma.ProductGetPayload<{ include: typeof productDetailInclude }>;

function serializeMany(rows: FullProduct[]) {
  return rows.map(serializeOne);
}

function serializeOne(p: FullProduct) {
  return {
    id: p.id,
    type: p.type,
    status: p.status,
    name: p.name,
    slug: p.slug,
    brand: p.brand,
    model: p.model,
    category: p.category,
    description: p.description,
    images: p.images,
    tags: p.tags,
    currency: p.currency,
    price: p.type === 'PRE_OWNED' && p.preownedDetail
      ? toNumber(p.preownedDetail.currentPrice)
      : toNumber(p.basePrice),
    newDetail: p.newDetail
      ? {
          sku: p.newDetail.sku,
          stockQuantity: p.newDetail.stockQuantity,
          reorderThreshold: p.newDetail.reorderThreshold,
          msrp: p.newDetail.msrp ? toNumber(p.newDetail.msrp) : null,
          warrantyMonths: p.newDetail.warrantyMonths,
          warrantyOptions: p.newDetail.warrantyOptions,
          isFeatured: p.newDetail.isFeatured,
        }
      : null,
    preownedDetail: p.preownedDetail
      ? {
          imeiOrSerial: p.preownedDetail.imeiOrSerial,
          conditionGrade: p.preownedDetail.conditionGrade,
          conditionScore: p.preownedDetail.conditionScore,
          originalRetail: toNumber(p.preownedDetail.originalRetail),
          currentPrice: toNumber(p.preownedDetail.currentPrice),
          depreciationFactor: p.preownedDetail.depreciationFactor,
          isSold: p.preownedDetail.isSold,
          gradedBy: p.preownedDetail.gradedBy,
          gradingNotes: p.preownedDetail.gradingNotes,
        }
      : null,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  };
}

// ---------- Internals ----------

async function ensureExists(productId: string) {
  const exists = await prisma.product.findUnique({
    where: { id: productId },
    select: { id: true },
  });
  if (!exists) throw notFound('Product not found');
}

function clamp01(n: number): number {
  return Math.min(10, Math.max(0, n));
}
