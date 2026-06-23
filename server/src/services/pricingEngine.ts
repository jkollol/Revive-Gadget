import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';
import { env } from '../config/env';
import { toDecimal, toNumber, round2 } from '../utils/money';
import { notFound } from '../utils/errors';

/**
 * Dynamic pricing engine for pre-owned devices.
 *
 * Formula (deterministic, extensible):
 *   rulePrice  = originalRetail * conditionFactor(score) * ageFactor(ageMonths)
 *   marketAdj  = rulePrice * (1 + marketSignal)        // +/- % from "the market"
 *   final      = rulePrice * (1 - w) + marketAdj * w     // blend by marketWeight
 *   currentPrice = clamp(final, floor, originalRetail)
 *
 * The `marketSignal` is intentionally pluggable. In dev we synthesize one from
 * the device's own attributes; in production you'd inject a real feed.
 *
 * Every successful reprice writes a row to PriceHistory.
 */
export interface RepriceInput {
  productId: string;
  reason?: string;
  changedBy?: string;
  /** Optional override of the market signal (-0.5 .. +0.5). */
  marketSignal?: number;
}

export interface RepriceResult {
  productId: string;
  previousPrice: number;
  newPrice: number;
  reason: string;
  components: {
    conditionFactor: number;
    ageFactor: number;
    rulePrice: number;
    marketAdjusted: number;
    blended: number;
    depreciationFactor: number;
  };
}

export async function repricePreowned(input: RepriceInput): Promise<RepriceResult> {
  const product = await prisma.product.findUnique({
    where: { id: input.productId },
    include: { preownedDetail: true },
  });
  if (!product || product.type !== 'PRE_OWNED' || !product.preownedDetail) {
    throw notFound('Pre-owned product not found');
  }

  const detail = product.preownedDetail;
  const ageMonths = monthsSince(product.createdAt);
  const conditionFactor = conditionToFactor(detail.conditionScore);
  const ageFactor = computeAgeFactor(ageMonths);

  const originalRetail = toNumber(detail.originalRetail);
  const rulePrice = round2(originalRetail * conditionFactor * ageFactor);

  const signal =
    input.marketSignal ?? (await fetchMarketSignal(product.brand, product.category));
  const marketAdjusted = round2(rulePrice * (1 + signal));

  const w = env.pricing.marketWeight;
  const blended = round2(rulePrice * (1 - w) + marketAdjusted * w);

  const floor = round2(originalRetail * 0.1); // never below 10% of retail
  const newPrice = Math.min(originalRetail, Math.max(floor, blended));
  const depreciationFactor = round2(newPrice / (originalRetail || 1));

  const previousPrice = toNumber(detail.currentPrice);

  // Persist atomically with the audit row.
  await prisma.$transaction([
    prisma.preownedProductDetail.update({
      where: { productId: product.id },
      data: {
        currentPrice: toDecimal(newPrice),
        depreciationFactor,
      },
    }),
    prisma.priceHistory.create({
      data: {
        productId: product.id,
        previousPrice: toDecimal(previousPrice),
        newPrice: toDecimal(newPrice),
        reason: input.reason ?? 'engine_recalculation',
        changedBy: input.changedBy,
      },
    }),
  ]);

  return {
    productId: product.id,
    previousPrice,
    newPrice,
    reason: input.reason ?? 'engine_recalculation',
    components: {
      conditionFactor,
      ageFactor,
      rulePrice,
      marketAdjusted,
      blended,
      depreciationFactor,
    },
  };
}

// ---------- Internals ----------

/** Map a 0..10 condition score to a 0..1 price multiplier. */
function conditionToFactor(score: number): number {
  const s = clamp(score, 0, 10);
  // 10 → 0.90, 9 → 0.82, 8 → 0.74, … 0 → 0.10
  return round2(0.1 + (s / 10) * 0.8);
}

/** Newer devices hold value; older devices decay. */
function computeAgeFactor(ageMonths: number): number {
  if (ageMonths <= 0) return 1;
  // ~1.5% loss per month, floored at 0.4 after ~40 months.
  const factor = 1 - 0.015 * ageMonths;
  return round2(Math.max(0.4, factor));
}

/** Pluggable market signal. Returns a value in [-0.5, +0.5]. */
async function fetchMarketSignal(_brand: string, _category: string): Promise<number> {
  // TODO: replace with a real market-data API. For now we return neutral.
  // A common extension: pull average list price for comparable graded units.
  return 0;
}

function monthsSince(date: Date): number {
  const ms = Date.now() - date.getTime();
  return Math.max(0, Math.floor(ms / (1000 * 60 * 60 * 24 * 30)));
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

// Reference Prisma.Decimal type for tree-shaking clarity.
void (0 as unknown as Prisma.Decimal);
