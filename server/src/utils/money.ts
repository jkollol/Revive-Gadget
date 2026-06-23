/**
 * Money helpers. Prices are stored as Prisma Decimal; we coerce to number only
 * at the API boundary for JSON serialization.
 */
import { Prisma } from '@prisma/client';

export type DecimalLike = Prisma.Decimal | number | string;

export function toNumber(value: DecimalLike): number {
  if (typeof value === 'number') return value;
  return new Prisma.Decimal(value).toNumber();
}

export function toDecimal(value: DecimalLike): Prisma.Decimal {
  return new Prisma.Decimal(value);
}

/** Round to 2dp as a number. Use for response shaping and tax/shipping math. */
export function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}
