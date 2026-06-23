import { Prisma } from '@prisma/client';
import { v4 as uuid } from 'uuid';
import { prisma } from '../../config/prisma';
import { badRequest, forbidden, notFound } from '../../utils/errors';
import { toDecimal, round2 } from '../../utils/money';
import { parsePagination, paginatedResult } from '../../utils/pagination';
import { getCartForCheckout } from '../cart/cart.service';
import { effectivePrice } from '../products/products.service';
import type { CreateOrderInput, UpdateOrderStatusInput } from './orders.dto';

const TAX_RATE = 0.08; // flat for demo; real impl derives from shipping region
const FLAT_SHIPPING = 9.99;

export async function createOrder(userId: string, input: CreateOrderInput) {
  const cart = await getCartForCheckout(userId);

  // Re-validate every line right before checkout (prevents races).
  const lines = [];
  let subtotal = 0;

  for (const item of cart.items) {
    if (item.product.status !== 'ACTIVE') {
      throw badRequest(`${item.product.name} is no longer available`);
    }

    const unitPrice = await effectivePrice(item.product);
    const warranty =
      input.warrantySelections?.[item.product.id] &&
      item.product.type === 'NEW'
        ? {
            months: input.warrantySelections[item.product.id].months,
            priceUsd: input.warrantySelections[item.product.id].priceUsd,
          }
        : null;
    const warrantyTotal = warranty ? round2(warranty.priceUsd * item.quantity) : 0;
    const lineTotal = round2(unitPrice * item.quantity + warrantyTotal);

    subtotal = round2(subtotal + lineTotal);

    lines.push({
      product: item.product,
      quantity: item.quantity,
      unitPrice,
      warrantySelected: warranty,
      conditionSnapshot:
        item.product.type === 'PRE_OWNED'
          ? item.product.preownedDetail?.conditionGrade ?? null
          : null,
      lineTotal,
    });
  }

  if (lines.length === 0) throw badRequest('Cart has no available items');

  const tax = round2(subtotal * TAX_RATE);
  const shipping = round2(FLAT_SHIPPING);
  const total = round2(subtotal + tax + shipping);

  const order = await prisma.$transaction(async (tx) => {
    // Decrement stock / mark sold + create the order with snapshots.
    for (const line of lines) {
      if (line.product.type === 'NEW') {
        const result = await tx.newProductDetail.updateMany({
          where: { productId: line.product.id, stockQuantity: { gte: line.quantity } },
          data: { stockQuantity: { decrement: line.quantity } },
        });
        if (result.count === 0) {
          throw badRequest(`Insufficient stock for ${line.product.name}`);
        }
      } else {
        const result = await tx.preownedProductDetail.updateMany({
          where: { productId: line.product.id, isSold: false },
          data: { isSold: true },
        });
        if (result.count === 0) {
          throw badRequest(`${line.product.name} was just sold by another customer`);
        }
      }
    }

    const created = await tx.order.create({
      data: {
        orderNumber: await nextOrderNumber(tx),
        userId,
        status: 'PENDING_PAYMENT',
        paymentStatus: 'PENDING',
        subtotal: toDecimal(subtotal),
        tax: toDecimal(tax),
        shipping: toDecimal(shipping),
        total: toDecimal(total),
        currency: 'USD',
        shippingAddress: input.shippingAddress as Prisma.InputJsonObject,
        billingAddress: (input.billingAddress ?? input.shippingAddress) as Prisma.InputJsonObject,
        notes: input.notes,
        placedAt: new Date(),
        items: {
          create: lines.map((line) => ({
            productId: line.product.id,
            productName: line.product.name,
            productType: line.product.type,
            quantity: line.quantity,
            unitPrice: toDecimal(line.unitPrice),
            warrantySelected: line.warrantySelected as Prisma.InputJsonValue | null,
            conditionSnapshot: line.conditionSnapshot,
            lineTotal: toDecimal(line.lineTotal),
          })),
        },
      },
      include: { items: true },
    });

    // Clear the cart now that the order is captured.
    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

    return created;
  });

  return serializeOrder(order);
}

export async function listMyOrders(
  userId: string,
  rawQuery: Record<string, unknown>,
) {
  const { page, limit, skip, take } = parsePagination(rawQuery);
  const [rows, total] = await prisma.$transaction([
    prisma.order.findMany({
      where: { userId },
      include: { items: true },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    }),
    prisma.order.count({ where: { userId } }),
  ]);
  return paginatedResult(rows.map(serializeOrder), total, page, limit);
}

export async function listAllOrders(rawQuery: Record<string, unknown>) {
  const { page, limit, skip, take } = parsePagination(rawQuery);
  const where: Prisma.OrderWhereInput = {};
  if (typeof rawQuery.status === 'string') where.status = rawQuery.status as never;

  const [rows, total] = await prisma.$transaction([
    prisma.order.findMany({
      where,
      include: { items: true, user: { select: { email: true, fullName: true } } },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    }),
    prisma.order.count({ where }),
  ]);
  return paginatedResult(rows.map(serializeOrder), total, page, limit);
}

export async function getOrder(orderId: string, requester: { id: string; role: string }) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });
  if (!order) throw notFound('Order not found');
  if (order.userId !== requester.id && requester.role !== 'ADMIN') {
    throw forbidden('You do not have access to this order');
  }
  return serializeOrder(order);
}

export async function updateStatus(
  orderId: string,
  input: UpdateOrderStatusInput,
) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw notFound('Order not found');

  const data: Prisma.OrderUpdateInput = { status: input.status };
  if (input.paymentStatus) data.paymentStatus = input.paymentStatus;
  if (input.paymentRef) data.paymentRef = input.paymentRef;
  if (input.notes) data.notes = input.notes;

  const now = new Date();
  if (input.status === 'PAID') data.paidAt = now;
  if (input.status === 'SHIPPED') data.shippedAt = now;
  if (input.status === 'DELIVERED') data.deliveredAt = now;

  const updated = await prisma.order.update({
    where: { id: orderId },
    data,
    include: { items: true },
  });
  return serializeOrder(updated);
}

export async function cancelOrder(orderId: string, requester: { id: string; role: string }) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw notFound('Order not found');
  if (order.userId !== requester.id && requester.role !== 'ADMIN') {
    throw forbidden('You cannot cancel this order');
  }
  if (!['PENDING_PAYMENT', 'PAID', 'PROCESSING'].includes(order.status)) {
    throw badRequest('Order can no longer be cancelled');
  }

  const updated = await prisma.$transaction(async (tx) => {
    // Release reserved inventory.
    for (const item of order.items ?? []) {
      if (item.productType === 'NEW') {
        await tx.newProductDetail.update({
          where: { productId: item.productId },
          data: { stockQuantity: { increment: item.quantity } },
        });
      } else {
        await tx.preownedProductDetail.update({
          where: { productId: item.productId },
          data: { isSold: false },
        });
      }
    }
    return tx.order.update({
      where: { id: orderId },
      data: { status: 'CANCELLED', paymentStatus: 'REFUNDED' },
      include: { items: true },
    });
  });

  return serializeOrder(updated);
}

// ---------- Internals ----------

async function nextOrderNumber(tx: Prisma.TransactionClient): Promise<string> {
  const year = new Date().getFullYear();
  const count = await tx.order.count({ where: { orderNumber: { startsWith: `ORD-${year}-` } } });
  const seq = String(count + 1).padStart(6, '0');
  return `ORD-${year}-${seq}`;
}

function serializeOrder(order: Prisma.OrderGetPayload<{ include: { items: true } }>) {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
    paymentStatus: order.paymentStatus,
    paymentMethod: order.paymentMethod,
    paymentRef: order.paymentRef,
    subtotal: Number(order.subtotal),
    discount: Number(order.discount),
    tax: Number(order.tax),
    shipping: Number(order.shipping),
    total: Number(order.total),
    currency: order.currency,
    shippingAddress: order.shippingAddress,
    billingAddress: order.billingAddress,
    notes: order.notes,
    placedAt: order.placedAt,
    paidAt: order.paidAt,
    shippedAt: order.shippedAt,
    deliveredAt: order.deliveredAt,
    items: order.items.map((i) => ({
      id: i.id,
      productId: i.productId,
      productName: i.productName,
      productType: i.productType,
      quantity: i.quantity,
      unitPrice: Number(i.unitPrice),
      warrantySelected: i.warrantySelected,
      conditionSnapshot: i.conditionSnapshot,
      lineTotal: Number(i.lineTotal),
    })),
    createdAt: order.createdAt,
  };
}

void uuid; // reserved for future external payment refs
