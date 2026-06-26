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

  // ---------- Pre-owned Sony headphones & Walkman ----------
  const xm3 = await prisma.product.create({
    data: {
      type: 'PRE_OWNED',
      status: 'ACTIVE',
      name: 'Sony WH-1000XM3',
      slug: 'sony-wh-1000xm3-preowned',
      brand: 'Sony',
      model: 'WH-1000XM3',
      category: 'Audio',
      description:
        'Pre-owned Sony WH-1000XM3 wireless noise-cancelling headphones, Black. Industry-leading ANC, 30-hour battery, LDAC. Graded EXCELLENT with original case and cable.',
      basePrice: 159.0,
      images: ['https://images.unsplash.com/photo-1583394838336-acd977736f90?w=800'],
      tags: ['audio', 'headphones', 'anc', 'sony', 'pre-owned'],
      preownedDetail: {
        create: {
          imeiOrSerial: 'SN-WH1000XM3-44120',
          conditionGrade: 'EXCELLENT' as ConditionGrade,
          conditionScore: 8.6,
          originalRetail: 349.0,
          currentPrice: 159.0,
          depreciationFactor: 0.46,
          gradedBy: admin.fullName,
          gradingNotes: 'Ear pads like new; slight wear on headband padding. ANC and touch controls fully functional.',
          gradedAt: new Date(),
        },
      },
    },
  });
  await prisma.testingRecord.createMany({
    data: [
      { productId: xm3.id, category: 'Battery', testName: 'Battery Life', result: 'PASS' as TestResult, measuredValue: '28h measured', testedBy: admin.fullName },
      { productId: xm3.id, category: 'Audio', testName: 'ANC Performance', result: 'PASS' as TestResult, measuredValue: '-32 dB attenuation', testedBy: admin.fullName },
      { productId: xm3.id, category: 'Connectivity', testName: 'Bluetooth 5.0 / LDAC', result: 'PASS' as TestResult, measuredValue: 'Stable at 10m', testedBy: admin.fullName },
      { productId: xm3.id, category: 'Controls', testName: 'Touch Panel', result: 'PASS' as TestResult, measuredValue: 'All gestures OK', testedBy: admin.fullName },
    ],
  });
  await prisma.priceHistory.create({
    data: { productId: xm3.id, previousPrice: 179.0, newPrice: 159.0, reason: 'market_adjustment', changedBy: admin.id },
  });

  const xm4 = await prisma.product.create({
    data: {
      type: 'PRE_OWNED',
      status: 'ACTIVE',
      name: 'Sony WH-1000XM4',
      slug: 'sony-wh-1000xm4-preowned',
      brand: 'Sony',
      model: 'WH-1000XM4',
      category: 'Audio',
      description:
        'Pre-owned Sony WH-1000XM4 wireless ANC headphones, Silver. Adds multipoint Bluetooth, wearing sensor, and Speak-to-Chat. Graded MINT — like new in box.',
      basePrice: 219.0,
      images: ['https://images.unsplash.com/photo-1545127398-14699f92334b?w=800'],
      tags: ['audio', 'headphones', 'anc', 'sony', 'pre-owned'],
      preownedDetail: {
        create: {
          imeiOrSerial: 'SN-WH1000XM4-77881',
          conditionGrade: 'MINT' as ConditionGrade,
          conditionScore: 9.4,
          originalRetail: 399.0,
          currentPrice: 219.0,
          depreciationFactor: 0.55,
          gradedBy: admin.fullName,
          gradingNotes: 'Essentially unused. Original packaging, manual, and accessories included.',
          gradedAt: new Date(),
        },
      },
    },
  });
  await prisma.testingRecord.createMany({
    data: [
      { productId: xm4.id, category: 'Battery', testName: 'Battery Life', result: 'PASS' as TestResult, measuredValue: '37h measured', testedBy: admin.fullName },
      { productId: xm4.id, category: 'Audio', testName: 'ANC Performance', result: 'PASS' as TestResult, measuredValue: '-34 dB attenuation', testedBy: admin.fullName },
      { productId: xm4.id, category: 'Connectivity', testName: 'Multipoint BT 5.0', result: 'PASS' as TestResult, measuredValue: '2 devices paired', testedBy: admin.fullName },
      { productId: xm4.id, category: 'Sensors', testName: 'Wearing Sensor / Speak-to-Chat', result: 'PASS' as TestResult, measuredValue: 'Responsive', testedBy: admin.fullName },
    ],
  });
  await prisma.priceHistory.create({
    data: { productId: xm4.id, previousPrice: 239.0, newPrice: 219.0, reason: 'market_adjustment', changedBy: admin.id },
  });

  const xm5 = await prisma.product.create({
    data: {
      type: 'PRE_OWNED',
      status: 'ACTIVE',
      name: 'Sony WH-1000XM5',
      slug: 'sony-wh-1000xm5-preowned',
      brand: 'Sony',
      model: 'WH-1000XM5',
      category: 'Audio',
      description:
        'Pre-owned Sony WH-1000XM5 flagship ANC headphones, Black. Two-chip processor, 8-mic ANC, foldable design. Graded EXCELLENT.',
      basePrice: 299.0,
      images: ['https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=800'],
      tags: ['audio', 'headphones', 'anc', 'sony', 'flagship', 'pre-owned'],
      preownedDetail: {
        create: {
          imeiOrSerial: 'SN-WH1000XM5-90031',
          conditionGrade: 'EXCELLENT' as ConditionGrade,
          conditionScore: 9.0,
          originalRetail: 399.0,
          currentPrice: 299.0,
          depreciationFactor: 0.75,
          gradedBy: admin.fullName,
          gradingNotes: 'Light handling marks on hinges; ear cushions perfect. ANC performance flagship-class.',
          gradedAt: new Date(),
        },
      },
    },
  });
  await prisma.testingRecord.createMany({
    data: [
      { productId: xm5.id, category: 'Battery', testName: 'Battery Life', result: 'PASS' as TestResult, measuredValue: '29h measured', testedBy: admin.fullName },
      { productId: xm5.id, category: 'Audio', testName: 'ANC (8-mic array)', result: 'PASS' as TestResult, measuredValue: '-38 dB attenuation', testedBy: admin.fullName },
      { productId: xm5.id, category: 'Connectivity', testName: 'Bluetooth 5.2 / LE Audio', result: 'PASS' as TestResult, measuredValue: 'Stable, low-latency', testedBy: admin.fullName },
      { productId: xm5.id, category: 'Controls', testName: 'Touch + Speak-to-Chat', result: 'PASS' as TestResult, measuredValue: 'All functions OK', testedBy: admin.fullName },
    ],
  });
  await prisma.priceHistory.create({
    data: { productId: xm5.id, previousPrice: 319.0, newPrice: 299.0, reason: 'market_adjustment', changedBy: admin.id },
  });

  const walkman = await prisma.product.create({
    data: {
      type: 'PRE_OWNED',
      status: 'ACTIVE',
      name: 'Sony NW-A33 Walkman',
      slug: 'sony-nw-a33-walkman-preowned',
      brand: 'Sony',
      model: 'NW-A33',
      category: 'Audio',
      description:
        'Pre-owned Sony NW-A33 Hi-Res Walkman digital audio player, 16GB + microSD. S-Master HX amplifier, DSEE HX upscaling. Audiophile-grade portable player.',
      basePrice: 139.0,
      images: ['https://images.unsplash.com/photo-1617059062941-78cdde3c1a3d?w=800'],
      tags: ['audio', 'dap', 'walkman', 'sony', 'hi-res', 'pre-owned'],
      preownedDetail: {
        create: {
          imeiOrSerial: 'SN-NWA33-20551',
          conditionGrade: 'EXCELLENT' as ConditionGrade,
          conditionScore: 8.4,
          originalRetail: 249.0,
          currentPrice: 139.0,
          depreciationFactor: 0.56,
          gradedBy: admin.fullName,
          gradingNotes: 'Screen pristine; minor scuffs on back panel. Buttons positive, headphone jack clean.',
          gradedAt: new Date(),
        },
      },
    },
  });
  await prisma.testingRecord.createMany({
    data: [
      { productId: walkman.id, category: 'Battery', testName: 'Playback Battery', result: 'PASS' as TestResult, measuredValue: '24h measured', testedBy: admin.fullName },
      { productId: walkman.id, category: 'Audio', testName: 'Hi-Res / DSD Playback', result: 'PASS' as TestResult, measuredValue: 'FLAC 24/192 + DSD OK', testedBy: admin.fullName },
      { productId: walkman.id, category: 'Storage', testName: '16GB + microSD Slot', result: 'PASS' as TestResult, measuredValue: 'Reads 256GB card', testedBy: admin.fullName },
      { productId: walkman.id, category: 'Audio', testName: '3.5mm Headphone Jack', result: 'PASS' as TestResult, measuredValue: 'Clean signal, no static', testedBy: admin.fullName },
    ],
  });
  await prisma.priceHistory.create({
    data: { productId: walkman.id, previousPrice: 159.0, newPrice: 139.0, reason: 'market_adjustment', changedBy: admin.id },
  });

  // ---------- Pre-owned mice with side scroll ----------
  const acerMouse = await prisma.product.create({
    data: {
      type: 'PRE_OWNED',
      status: 'ACTIVE',
      name: 'Acer OMW1WL Wireless Mouse',
      slug: 'acer-omw1wl-wireless-mouse-preowned',
      brand: 'Acer',
      model: 'OMW1WL',
      category: 'Peripherals',
      description:
        'Pre-owned Acer OMW1WL wireless mouse with side-scroll wheel and programmable thumb buttons. Ergonomic right-hand design, 2.4GHz + Bluetooth dual mode.',
      basePrice: 29.0,
      images: ['https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800'],
      tags: ['mouse', 'peripheral', 'acer', 'side-scroll', 'pre-owned'],
      preownedDetail: {
        create: {
          imeiOrSerial: 'SN-ACER-OMW1WL-1182',
          conditionGrade: 'GOOD' as ConditionGrade,
          conditionScore: 7.6,
          originalRetail: 59.0,
          currentPrice: 29.0,
          depreciationFactor: 0.49,
          gradedBy: admin.fullName,
          gradingNotes: 'Light wear on primary clicks; side-scroll wheel and thumb buttons fully functional. Feet intact.',
          gradedAt: new Date(),
        },
      },
    },
  });
  await prisma.testingRecord.createMany({
    data: [
      { productId: acerMouse.id, category: 'Buttons', testName: 'Primary Clicks + Side Buttons', result: 'PASS' as TestResult, measuredValue: 'All responsive', testedBy: admin.fullName },
      { productId: acerMouse.id, category: 'Scroll', testName: 'Vertical + Side-Scroll Wheel', result: 'PASS' as TestResult, measuredValue: 'Both axes smooth', testedBy: admin.fullName },
      { productId: acerMouse.id, category: 'Sensor', testName: 'Tracking Accuracy', result: 'PASS' as TestResult, measuredValue: 'Accurate on all surfaces', testedBy: admin.fullName },
      { productId: acerMouse.id, category: 'Connectivity', testName: '2.4GHz + Bluetooth', result: 'WARN' as TestResult, measuredValue: 'BT occasionally needs re-pair', notes: 'Reconnects within 2s, otherwise stable.', testedBy: admin.fullName },
    ],
  });
  await prisma.priceHistory.create({
    data: { productId: acerMouse.id, previousPrice: 35.0, newPrice: 29.0, reason: 'market_adjustment', changedBy: admin.id },
  });

  const logiMouse = await prisma.product.create({
    data: {
      type: 'PRE_OWNED',
      status: 'ACTIVE',
      name: 'Logitech MX Master 2S',
      slug: 'logitech-mx-master-2s-preowned',
      brand: 'Logitech',
      model: 'MX Master 2S',
      category: 'Peripherals',
      description:
        'Pre-owned Logitech MX Master 2S wireless mouse with MagSpeed side-scroll wheel (horizontal + vertical), Flow cross-computer control, and 4000 DPI sensor. Iconic productivity mouse.',
      basePrice: 64.0,
      images: ['https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800'],
      tags: ['mouse', 'peripheral', 'logitech', 'side-scroll', 'productivity', 'pre-owned'],
      preownedDetail: {
        create: {
          imeiOrSerial: 'SN-LOGI-MX2S-90437',
          conditionGrade: 'EXCELLENT' as ConditionGrade,
          conditionScore: 8.7,
          originalRetail: 99.0,
          currentPrice: 64.0,
          depreciationFactor: 0.65,
          gradedBy: admin.fullName,
          gradingNotes: 'Minimal wear; thumb wheel (side-scroll) and gesture button pristine. USB receiver included.',
          gradedAt: new Date(),
        },
      },
    },
  });
  await prisma.testingRecord.createMany({
    data: [
      { productId: logiMouse.id, category: 'Buttons', testName: 'Primary + Thumb + Gesture', result: 'PASS' as TestResult, measuredValue: 'All responsive', testedBy: admin.fullName },
      { productId: logiMouse.id, category: 'Scroll', testName: 'MagSpeed + Side-Scroll Wheel', result: 'PASS' as TestResult, measuredValue: 'Smooth + free-spin OK', testedBy: admin.fullName },
      { productId: logiMouse.id, category: 'Sensor', testName: '4000 DPI Tracking', result: 'PASS' as TestResult, measuredValue: 'Precise on glass', testedBy: admin.fullName },
      { productId: logiMouse.id, category: 'Connectivity', testName: 'Flow / Multi-device', result: 'PASS' as TestResult, measuredValue: '2 devices, Flow seamless', testedBy: admin.fullName },
    ],
  });
  await prisma.priceHistory.create({
    data: { productId: logiMouse.id, previousPrice: 72.0, newPrice: 64.0, reason: 'market_adjustment', changedBy: admin.id },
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
