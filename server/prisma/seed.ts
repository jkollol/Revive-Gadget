import bcrypt from 'bcryptjs';
import { PrismaClient, ConditionGrade, TestResult } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding GadgetHub…');

  // ---------- Clean slate (makes the seed idempotent) ----------
  // Order matters: respect FK constraints by deleting dependents first.
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.priceHistory.deleteMany();
  await prisma.testingRecord.deleteMany();
  await prisma.preownedProductDetail.deleteMany();
  await prisma.newProductDetail.deleteMany();
  await prisma.product.deleteMany();
  await prisma.address.deleteMany();
  await prisma.user.deleteMany();
  console.log('   cleared existing rows.');

  // ---------- Users ----------
  const passwordHash = await bcrypt.hash('Admin#1234', 10);
  const aliceHash = await bcrypt.hash('Alice#1234', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@gadgethub.test' },
    update: {},
    create: {
      email: 'admin@gadgethub.test',
      passwordHash,
      fullName: 'Site Admin',
      role: 'ADMIN',
      cart: { create: {} },
    },
  });

  const alice = await prisma.user.upsert({
    where: { email: 'alice@gadgethub.test' },
    update: {},
    create: {
      email: 'alice@gadgethub.test',
      passwordHash: aliceHash,
      fullName: 'Alice Buyer',
      role: 'CUSTOMER',
      phone: '+1-555-0100',
      cart: { create: {} },
      addresses: {
        create: [
          {
            label: 'Home',
            line1: '742 Evergreen Terrace',
            city: 'Springfield',
            state: 'OR',
            postalCode: '97403',
            country: 'US',
            isDefault: true,
          },
        ],
      },
    },
    include: { cart: true },
  });

  // ---------- New products ----------
  await prisma.product.create({
    data: {
      type: 'NEW',
      status: 'ACTIVE',
      name: 'Apex Pro 14 Laptop',
      slug: 'apex-pro-14-laptop',
      brand: 'Apex',
      model: 'AP14-M4',
      category: 'Laptops',
      description:
        '14-inch flagship laptop with M4-class chip, 18-hour battery, Liquid Retina XDR display. Sealed retail unit.',
      basePrice: 1799.0,
      images: [
        'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800',
        'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800',
      ],
      tags: ['laptop', 'premium', 'workstation'],
      newDetail: {
        create: {
          sku: 'APX-AP14-M4',
          stockQuantity: 25,
          reorderThreshold: 5,
          msrp: 1899.0,
          warrantyMonths: 12,
          warrantyOptions: [
            { months: 24, priceUsd: 199 },
            { months: 36, priceUsd: 329 },
          ],
          isFeatured: true,
        },
      },
    },
  });

  await prisma.product.create({
    data: {
      type: 'NEW',
      status: 'ACTIVE',
      name: 'Nimbus Wireless Headphones',
      slug: 'nimbus-wireless-headphones',
      brand: 'Nimbus',
      model: 'NWH-2',
      category: 'Audio',
      description:
        'Over-ear ANC headphones with 40-hour battery, spatial audio, and USB-C fast charging.',
      basePrice: 349.0,
      images: [
        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800',
      ],
      tags: ['audio', 'anc', 'wireless'],
      newDetail: {
        create: {
          sku: 'NIM-NWH-2',
          stockQuantity: 80,
          reorderThreshold: 10,
          warrantyMonths: 24,
          warrantyOptions: [{ months: 48, priceUsd: 49 }],
          isFeatured: true,
        },
      },
    },
  });

  // ---------- Pre-owned products ----------
  const iphone = await prisma.product.create({
    data: {
      type: 'PRE_OWNED',
      status: 'ACTIVE',
      name: 'iPhone 14 Pro 256GB',
      slug: 'iphone-14-pro-256gb-preowned',
      brand: 'Apple',
      model: 'A2650',
      category: 'Smartphones',
      description:
        'Pre-owned iPhone 14 Pro, Deep Purple. Fully tested and graded EXCELLENT. Battery health 91%.',
      basePrice: 729.0, // recomputed by engine below
      images: [
        'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=800',
      ],
      tags: ['smartphone', 'apple', 'pre-owned'],
      preownedDetail: {
        create: {
          imeiOrSerial: 'IMEI-356938035643809',
          conditionGrade: 'EXCELLENT' as ConditionGrade,
          conditionScore: 8.8,
          originalRetail: 1099.0,
          currentPrice: 729.0,
          depreciationFactor: 0.66,
          gradedBy: admin.fullName,
          gradingNotes: 'Minor scuff on bottom-right frame; display and cameras perfect.',
          gradedAt: new Date(),
        },
      },
    },
  });

  await prisma.testingRecord.createMany({
    data: [
      {
        productId: iphone.id,
        category: 'Battery',
        testName: 'Battery Health',
        result: 'PASS' as TestResult,
        measuredValue: '91%',
        testedBy: admin.fullName,
      },
      {
        productId: iphone.id,
        category: 'Display',
        testName: 'Dead Pixel Check',
        result: 'PASS' as TestResult,
        measuredValue: '0 dead pixels',
        testedBy: admin.fullName,
      },
      {
        productId: iphone.id,
        category: 'Camera',
        testName: 'Rear + Front Capture',
        result: 'PASS' as TestResult,
        measuredValue: 'All lenses OK',
        testedBy: admin.fullName,
      },
      {
        productId: iphone.id,
        category: 'Connectivity',
        testName: 'Wi-Fi / Bluetooth / Cellular',
        result: 'PASS' as TestResult,
        measuredValue: 'All OK',
        testedBy: admin.fullName,
      },
      {
        productId: iphone.id,
        category: 'Sensors',
        testName: 'Face ID',
        result: 'WARN' as TestResult,
        measuredValue: 'Occasional retry',
        notes: 'Works but occasionally requires re-angle; replaced dot projector is functional.',
        testedBy: admin.fullName,
      },
    ],
  });

  await prisma.priceHistory.create({
    data: {
      productId: iphone.id,
      previousPrice: 729.0,
      newPrice: 729.0,
      reason: 'initial_grading',
      changedBy: admin.id,
    },
  });

  const pixel = await prisma.product.create({
    data: {
      type: 'PRE_OWNED',
      status: 'ACTIVE',
      name: 'Pixel 8 128GB',
      slug: 'pixel-8-128gb-preowned',
      brand: 'Google',
      model: 'GP8',
      category: 'Smartphones',
      description:
        'Pre-owned Pixel 8, Obsidian. Graded GOOD with clean ESN. Battery health 87%.',
      basePrice: 419.0,
      images: ['https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=800'],
      tags: ['smartphone', 'google', 'pre-owned'],
      preownedDetail: {
        create: {
          imeiOrSerial: 'SN-PIX8-77123',
          conditionGrade: 'GOOD' as ConditionGrade,
          conditionScore: 7.2,
          originalRetail: 699.0,
          currentPrice: 419.0,
          depreciationFactor: 0.6,
          gradedBy: admin.fullName,
          gradingNotes: 'Light scratches on back glass; screen pristine.',
          gradedAt: new Date(),
        },
      },
    },
  });

  await prisma.priceHistory.create({
    data: {
      productId: pixel.id,
      previousPrice: 419.0,
      newPrice: 419.0,
      reason: 'initial_grading',
      changedBy: admin.id,
    },
  });

  // ---------- Alice's cart ----------
  await prisma.cartItem.create({
    data: {
      cartId: alice.cart!.id,
      productId: iphone.id,
      quantity: 1,
    },
  });

  console.log('✅ Seed complete.');
  console.log('   Admin  : admin@gadgethub.test / Admin#1234');
  console.log('   Customer: alice@gadgethub.test / Alice#1234');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
