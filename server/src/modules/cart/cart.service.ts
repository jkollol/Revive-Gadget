import { prisma } from '../../config/prisma';
import { badRequest, notFound } from '../../utils/errors';
import { assertOrderable, effectivePrice } from '../products/products.service';
import { round2 } from '../../utils/money';
import type { AddCartItemInput, UpdateCartItemInput } from './cart.dto';

const cartInclude = {
  items: {
    include: {
      product: {
        include: {
          newDetail: true,
          preownedDetail: true,
        },
      },
    },
    orderBy: { addedAt: 'asc' as const },
  },
} as const;

export async function getMyCart(userId: string) {
  const cart = await ensureCart(userId);
  return serializeCart(cart);
}

export async function addItem(userId: string, input: AddCartItemInput) {
  await assertOrderable(input.productId, input.quantity);

  const cart = await ensureCart(userId);
  await prisma.cartItem.upsert({
    where: { cartId_productId: { cartId: cart.id, productId: input.productId } },
    create: { cartId: cart.id, productId: input.productId, quantity: input.quantity },
    update: { quantity: { increment: input.quantity } },
  });

  return serializeCart(await reloadCart(userId));
}

export async function updateItem(
  userId: string,
  productId: string,
  input: UpdateCartItemInput,
) {
  const cart = await ensureCart(userId);
  const item = await prisma.cartItem.findUnique({
    where: { cartId_productId: { cartId: cart.id, productId } },
  });
  if (!item) throw notFound('Cart item not found');

  if (input.quantity === 0) {
    await prisma.cartItem.delete({ where: { id: item.id } });
  } else {
    await assertOrderable(productId, input.quantity);
    await prisma.cartItem.update({
      where: { id: item.id },
      data: { quantity: input.quantity },
    });
  }
  return serializeCart(await reloadCart(userId));
}

export async function removeItem(userId: string, productId: string) {
  const cart = await ensureCart(userId);
  await prisma.cartItem.deleteMany({ where: { cartId: cart.id, productId } });
  return serializeCart(await reloadCart(userId));
}

export async function clearCart(userId: string) {
  const cart = await ensureCart(userId);
  await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
  return serializeCart(await reloadCart(userId));
}

// ---------- Checkout helpers (used by orders module) ----------

export async function getCartForCheckout(userId: string) {
  const cart = await ensureCart(userId);
  const fresh = await prisma.cart.findUnique({
    where: { id: cart.id },
    include: cartInclude,
  });
  if (!fresh || fresh.items.length === 0) {
    throw badRequest('Cart is empty');
  }
  return fresh;
}

// ---------- Internals ----------

async function ensureCart(userId: string) {
  const existing = await prisma.cart.findUnique({ where: { userId } });
  if (existing) return existing;
  return prisma.cart.create({ data: { userId } });
}

async function reloadCart(userId: string) {
  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: cartInclude,
  });
  if (!cart) throw notFound('Cart not found');
  return cart;
}

type FullCart = NonNullable<Awaited<ReturnType<typeof reloadCart>>>;

async function serializeCart(cart: FullCart) {
  const items = [];
  let subtotal = 0;

  for (const item of cart.items) {
    if (item.product.status !== 'ACTIVE') continue; // skip stale items
    const unit = await effectivePrice(item.product);
    const lineTotal = round2(unit * item.quantity);
    subtotal = round2(subtotal + lineTotal);
    items.push({
      id: item.id,
      productId: item.product.id,
      slug: item.product.slug,
      name: item.product.name,
      type: item.product.type,
      brand: item.product.brand,
      image: item.product.images[0] ?? null,
      quantity: item.quantity,
      unitPrice: unit,
      lineTotal,
      stockOrAvailability:
        item.product.type === 'NEW'
          ? item.product.newDetail?.stockQuantity ?? 0
          : item.product.preownedDetail?.isSold
            ? 'sold'
            : 'available',
    });
  }

  const tax = round2(subtotal * 0.0); // tax computed at checkout/region
  return {
    id: cart.id,
    items,
    summary: {
      subtotal,
      tax,
      total: round2(subtotal + tax),
      itemCount: items.reduce((n, i) => n + i.quantity, 0),
    },
    updatedAt: cart.updatedAt,
  };
}
