import { prisma } from '../../config/prisma';
import { notFound } from '../../utils/errors';
import type { UpdateUserInput, UpsertAddressInput } from './users.dto';

export async function updateProfile(userId: string, input: UpdateUserInput) {
  return prisma.user.update({
    where: { id: userId },
    data: {
      ...(input.fullName !== undefined && { fullName: input.fullName }),
      ...(input.phone !== undefined && { phone: input.phone }),
    },
    select: { id: true, email: true, fullName: true, phone: true, role: true },
  });
}

export async function listAddresses(userId: string) {
  return prisma.address.findMany({
    where: { userId },
    orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
  });
}

export async function upsertAddress(userId: string, input: UpsertAddressInput) {
  // Ensure only one default per user.
  if (input.isDefault) {
    await prisma.address.updateMany({
      where: { userId, isDefault: true },
      data: { isDefault: false },
    });
  }

  if (input.id) {
    const existing = await prisma.address.findFirst({
      where: { id: input.id, userId },
    });
    if (!existing) throw notFound('Address not found');
    return prisma.address.update({
      where: { id: input.id },
      data: {
        label: input.label,
        line1: input.line1,
        line2: input.line2,
        city: input.city,
        state: input.state,
        postalCode: input.postalCode,
        country: input.country,
        isDefault: input.isDefault,
      },
    });
  }

  return prisma.address.create({
    data: {
      userId,
      label: input.label,
      line1: input.line1,
      line2: input.line2,
      city: input.city,
      state: input.state,
      postalCode: input.postalCode,
      country: input.country,
      isDefault: input.isDefault,
    },
  });
}

export async function deleteAddress(userId: string, addressId: string) {
  const existing = await prisma.address.findFirst({ where: { id: addressId, userId } });
  if (!existing) throw notFound('Address not found');
  await prisma.address.delete({ where: { id: addressId } });
  return { deleted: true };
}
