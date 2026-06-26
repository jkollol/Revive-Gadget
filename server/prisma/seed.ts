import bcrypt from 'bcryptjs';
import { PrismaClient, ConditionGrade, TestResult } from '@prisma/client';

const prisma = new PrismaClient();

type NewSpec = {
  sku: string; stock: number; reorder: number; warranty: number; msrp?: number;
  featured?: boolean; warrantyOptions?: { months: number; priceUsd: number }[];
};
type PreSpec = {
  imei: string; grade: ConditionGrade; score: number; retail: number; price: number;
  depreciation: number; notes: string;
};
type ProductSeed = {
  type: 'NEW' | 'PRE_OWNED';
  name: string; slug: string; brand: string; model: string; category: string;
  description: string; price: number; images: string[]; tags: string[];
  tests?: { category: string; testName: string; result: TestResult; value?: string; notes?: string }[];
  newSpec?: NewSpec;
  preSpec?: PreSpec;
};

const IMG = {
  phone: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800',
  phone2: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=800',
  phone3: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=800',
  phone4: 'https://images.unsplash.com/photo-1556656793-08538906a9f8?w=800',
  laptop: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800',
  laptop2: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800',
  laptop3: 'https://images.unsplash.com/photo-1611186871348-1cb553f3860e?w=800',
  laptop4: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=800',
  headphones: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800',
  headphones2: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=800',
  headphones3: 'https://images.unsplash.com/photo-1545127398-14699f92334b?w=800',
  headphones4: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=800',
  earbuds: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800',
  earbuds2: 'https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?w=800',
  watch: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800',
  watch2: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=800',
  watch3: 'https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?w=800',
  tablet: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=800',
  tablet2: 'https://images.unsplash.com/photo-1561154464-82e9adf32764?w=800',
  mouse: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800',
  mouse2: 'https://images.unsplash.com/photo-1611048268330-61de18727e86?w=800',
  keyboard: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800',
  keyboard2: 'https://images.unsplash.com/photo-1595225476474-87563907a212?w=800',
  console: 'https://images.unsplash.com/photo-1486401899868-0e435ed85128?w=800',
  console2: 'https://images.unsplash.com/photo-1607853202273-797f1c22a38e?w=800',
  camera: 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=800',
  camera2: 'https://images.unsplash.com/photo-1606983340126-99ab4feaa64a?w=800',
  speaker: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800',
  speaker2: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?w=800',
  dap: 'https://images.unsplash.com/photo-1617059062941-78cdde3c1a3d?w=800',
  vr: 'https://images.unsplash.com/photo-1622979135225-d2ba269cf1ac?w=800',
};

const products: ProductSeed[] = [
  // NEW PHONES (4)
  { type: 'NEW', name: 'iPhone 15 Pro Max 256GB', slug: 'iphone-15-pro-max-256gb', brand: 'Apple', model: 'A2849', category: 'Smartphones', description: 'Titanium flagship. A17 Pro chip, 48MP camera, USB-C, Action Button. Sealed retail unit.', price: 1199, images: [IMG.phone], tags: ['smartphone','apple','flagship'], newSpec: { sku: 'APL-IP15PM-256', stock: 30, reorder: 6, warranty: 12, msrp: 1199, featured: true, warrantyOptions: [{months:24,priceUsd:199},{months:36,priceUsd:329}] } },
  { type: 'NEW', name: 'Samsung Galaxy S24 Ultra 512GB', slug: 'galaxy-s24-ultra-512gb', brand: 'Samsung', model: 'SM-S928U', category: 'Smartphones', description: 'Titanium frame, built-in S Pen, 200MP camera, Galaxy AI, 6.8" QHD+ display.', price: 1419, images: [IMG.phone4], tags: ['smartphone','samsung','android'], newSpec: { sku: 'SAM-S24U-512', stock: 22, reorder: 5, warranty: 12, msrp: 1419, featured: true, warrantyOptions: [{months:24,priceUsd:179}] } },
  { type: 'NEW', name: 'Google Pixel 8 Pro 128GB', slug: 'pixel-8-pro-128gb', brand: 'Google', model: 'GP8P', category: 'Smartphones', description: 'Tensor G3, Magic Editor, 7 years of OS updates, 50MP main + 48MP telephoto.', price: 999, images: [IMG.phone3], tags: ['smartphone','google','pixel'], newSpec: { sku: 'GGL-P8P-128', stock: 18, reorder: 4, warranty: 12 } },
  { type: 'NEW', name: 'Nothing Phone (2) 256GB', slug: 'nothing-phone-2-256gb', brand: 'Nothing', model: 'A065', category: 'Smartphones', description: 'Glyph Interface, Snapdragon 8+ Gen 1, transparent back, dot-matrix aesthetic.', price: 699, images: [IMG.phone2], tags: ['smartphone','nothing','glyph'], newSpec: { sku: 'NTH-P2-256', stock: 14, reorder: 3, warranty: 24, featured: true } },

  // PRE-OWNED PHONES (5)
  { type: 'PRE_OWNED', name: 'iPhone 14 Pro 256GB', slug: 'iphone-14-pro-256gb-preowned', brand: 'Apple', model: 'A2650', category: 'Smartphones', description: 'Pre-owned iPhone 14 Pro, Deep Purple. Fully tested, battery health 91%.', price: 729, images: [IMG.phone2], tags: ['smartphone','apple','pre-owned'], tests: [{category:'Battery',testName:'Battery Health',result:'PASS',value:'91%'},{category:'Display',testName:'Dead Pixel Check',result:'PASS',value:'0 dead pixels'},{category:'Camera',testName:'Rear + Front Capture',result:'PASS',value:'All lenses OK'},{category:'Sensors',testName:'Face ID',result:'WARN',value:'Occasional retry',notes:'Works but occasionally requires re-angle.'}], preSpec: { imei: 'IMEI-356938035643809', grade: 'EXCELLENT', score: 8.8, retail: 1099, price: 729, depreciation: 0.66, notes: 'Minor scuff on bottom-right frame; display and cameras perfect.' } },
  { type: 'PRE_OWNED', name: 'Pixel 8 128GB', slug: 'pixel-8-128gb-preowned', brand: 'Google', model: 'GP8', category: 'Smartphones', description: 'Pre-owned Pixel 8, Obsidian. Clean ESN, battery health 87%.', price: 419, images: [IMG.phone3], tags: ['smartphone','google','pre-owned'], tests: [{category:'Battery',testName:'Battery Health',result:'PASS',value:'87%'},{category:'Display',testName:'Dead Pixel Check',result:'PASS',value:'Clean'}], preSpec: { imei: 'SN-PIX8-77123', grade: 'GOOD', score: 7.2, retail: 699, price: 419, depreciation: 0.6, notes: 'Light scratches on back glass; screen pristine.' } },
  { type: 'PRE_OWNED', name: 'Samsung Galaxy S23 Ultra 256GB', slug: 'galaxy-s23-ultra-256gb-preowned', brand: 'Samsung', model: 'SM-S918U', category: 'Smartphones', description: 'Pre-owned S23 Ultra, Phantom Black. S Pen included, 200MP camera, battery 89%.', price: 689, images: [IMG.phone4], tags: ['smartphone','samsung','pre-owned','s-pen'], tests: [{category:'Battery',testName:'Battery Health',result:'PASS',value:'89%'},{category:'Stylus',testName:'S Pen Function',result:'PASS',value:'All features OK'},{category:'Camera',testName:'200MP Capture',result:'PASS',value:'Sharp'}], preSpec: { imei: 'SN-S23U-55210', grade: 'EXCELLENT', score: 8.5, retail: 1199, price: 689, depreciation: 0.57, notes: 'Excellent condition, original box and S Pen.' } },
  { type: 'PRE_OWNED', name: 'OnePlus 11 5G 128GB', slug: 'oneplus-11-5g-128gb-preowned', brand: 'OnePlus', model: 'CPH2449', category: 'Smartphones', description: 'Pre-owned OnePlus 11, Titan Black. Snapdragon 8 Gen 2, 100W fast charging.', price: 499, images: [IMG.phone4], tags: ['smartphone','oneplus','pre-owned'], tests: [{category:'Battery',testName:'Charging Speed',result:'PASS',value:'0-100% in 26 min'},{category:'Display',testName:'LTPO 3.0',result:'PASS',value:'Smooth 120Hz'}], preSpec: { imei: 'SN-OP11-99012', grade: 'MINT', score: 9.1, retail: 699, price: 499, depreciation: 0.71, notes: 'Like new, all accessories included.' } },
  { type: 'PRE_OWNED', name: 'iPhone 13 128GB', slug: 'iphone-13-128gb-preowned', brand: 'Apple', model: 'A2633', category: 'Smartphones', description: 'Pre-owned iPhone 13, Midnight. Reliable daily driver, battery 90%.', price: 379, images: [IMG.phone], tags: ['smartphone','apple','pre-owned','budget'], tests: [{category:'Battery',testName:'Battery Health',result:'PASS',value:'90%'},{category:'Connectivity',testName:'5G / Wi-Fi',result:'PASS',value:'All OK'}], preSpec: { imei: 'IMEI-449201884309221', grade: 'GOOD', score: 7.8, retail: 699, price: 379, depreciation: 0.54, notes: 'Minor wear on aluminum frame; screen perfect.' } },

  // NEW LAPTOPS (4)
  { type: 'NEW', name: 'MacBook Pro 14" M3 Pro', slug: 'macbook-pro-14-m3pro', brand: 'Apple', model: 'MRX33', category: 'Laptops', description: 'M3 Pro chip, 18GB unified memory, Liquid Retina XDR, 18-hour battery.', price: 1999, images: [IMG.laptop], tags: ['laptop','macbook','apple','workstation'], newSpec: { sku: 'APL-MBP14-M3P', stock: 15, reorder: 3, warranty: 12, msrp: 1999, featured: true, warrantyOptions: [{months:36,priceUsd:349}] } },
  { type: 'NEW', name: 'Dell XPS 15 (9530)', slug: 'dell-xps-15-9530', brand: 'Dell', model: 'XPS9530', category: 'Laptops', description: 'Intel i7-13700H, RTX 4060, 16GB RAM, 512GB SSD, 3.5K OLED touch.', price: 1799, images: [IMG.laptop2], tags: ['laptop','dell','windows','creator'], newSpec: { sku: 'DEL-XPS15-9530', stock: 12, reorder: 3, warranty: 12, featured: true, warrantyOptions: [{months:24,priceUsd:229}] } },
  { type: 'NEW', name: 'Lenovo ThinkPad X1 Carbon Gen 11', slug: 'thinkpad-x1-carbon-gen11', brand: 'Lenovo', model: '21HM', category: 'Laptops', description: 'i7-1365U, 32GB LPDDR5, 1TB SSD, 14" 2.8K OLED. Business ultrabook.', price: 1699, images: [IMG.laptop3], tags: ['laptop','thinkpad','business'], newSpec: { sku: 'LEN-X1C-G11', stock: 9, reorder: 2, warranty: 36 } },
  { type: 'NEW', name: 'ASUS ROG Zephyrus G14', slug: 'rog-zephyrus-g14', brand: 'ASUS', model: 'GA402', category: 'Laptops', description: 'Ryzen 9 7940HS, RTX 4070, 16GB, 1TB, 14" QHD+ 165Hz. Gaming + portable.', price: 1899, images: [IMG.laptop4], tags: ['laptop','gaming','asus','rog'], newSpec: { sku: 'ASU-G14-4070', stock: 8, reorder: 2, warranty: 12, warrantyOptions: [{months:24,priceUsd:199}] } },

  // PRE-OWNED LAPTOPS (3)
  { type: 'PRE_OWNED', name: 'MacBook Air M2 13"', slug: 'macbook-air-m2-13-preowned', brand: 'Apple', model: 'MLY33', category: 'Laptops', description: 'Pre-owned MacBook Air M2, 8GB/256GB, Midnight. 18h battery, fanless.', price: 849, images: [IMG.laptop], tags: ['laptop','macbook','apple','pre-owned'], tests: [{category:'Battery',testName:'Cycle Count',result:'PASS',value:'142 cycles'},{category:'Display',testName:'Liquid Retina',result:'PASS',value:'No dead pixels'},{category:'Ports',testName:'USB-C / MagSafe',result:'PASS',value:'All functional'}], preSpec: { imei: 'SN-MBA-M2-33011', grade: 'EXCELLENT', score: 8.9, retail: 1199, price: 849, depreciation: 0.71, notes: 'Excellent, minor keyboard shine.' } },
  { type: 'PRE_OWNED', name: 'Surface Laptop 5 13.5"', slug: 'surface-laptop-5-13-preowned', brand: 'Microsoft', model: 'Surface 5', category: 'Laptops', description: 'Pre-owned Surface Laptop 5, i5, 8GB/256GB, Platinum.', price: 599, images: [IMG.laptop2], tags: ['laptop','surface','microsoft','pre-owned'], tests: [{category:'Battery',testName:'Runtime',result:'PASS',value:'12h measured'},{category:'Display',testName:'PixelSense Touch',result:'PASS',value:'Responsive'}], preSpec: { imei: 'SN-SL5-77182', grade: 'GOOD', score: 7.5, retail: 999, price: 599, depreciation: 0.6, notes: 'Light scratches on base; screen clean.' } },
  { type: 'PRE_OWNED', name: 'MacBook Pro 16" M1 Max', slug: 'macbook-pro-16-m1max-preowned', brand: 'Apple', model: 'MK1H3', category: 'Laptops', description: 'Pre-owned MacBook Pro 16" M1 Max, 32GB/1TB, Space Gray. Powerhouse.', price: 1899, images: [IMG.laptop3], tags: ['laptop','macbook','apple','pre-owned','workstation'], tests: [{category:'Battery',testName:'Cycle Count',result:'PASS',value:'280 cycles'},{category:'Display',testName:'XDR Panel',result:'PASS',value:'Pristine'},{category:'GPU',testName:'32-core Render',result:'PASS',value:'Stable'}], preSpec: { imei: 'SN-MBP16-M1MX-90214', grade: 'EXCELLENT', score: 8.7, retail: 3099, price: 1899, depreciation: 0.61, notes: 'Excellent, original box and charger.' } },

  // NEW AUDIO (4)
  { type: 'NEW', name: 'AirPods Pro 2 (USB-C)', slug: 'airpods-pro-2-usb-c', brand: 'Apple', model: 'MTJV3', category: 'Audio', description: 'H2 chip, 2x ANC, Adaptive Audio, USB-C charging case.', price: 249, images: [IMG.earbuds], tags: ['audio','airpods','apple','anc'], newSpec: { sku: 'APL-APP2-USBC', stock: 60, reorder: 10, warranty: 12, featured: true } },
  { type: 'NEW', name: 'Sony WH-1000XM5', slug: 'sony-wh-1000xm5', brand: 'Sony', model: 'WH-1000XM5', category: 'Audio', description: 'Flagship ANC, 8-mic array, 30h battery, multipoint Bluetooth 5.2.', price: 399, images: [IMG.headphones4], tags: ['audio','headphones','anc','sony'], newSpec: { sku: 'SNY-WH1000XM5', stock: 35, reorder: 6, warranty: 12, featured: true, warrantyOptions: [{months:24,priceUsd:49}] } },
  { type: 'NEW', name: 'Bose QuietComfort Ultra', slug: 'bose-qc-ultra', brand: 'Bose', model: 'QC-Ultra', category: 'Audio', description: 'Immersive Audio, world-class comfort, 24h battery, snap-on ANC.', price: 429, images: [IMG.headphones], tags: ['audio','headphones','bose','anc'], newSpec: { sku: 'BSE-QC-ULTRA', stock: 20, reorder: 4, warranty: 12 } },
  { type: 'NEW', name: 'Samsung Galaxy Buds3 Pro', slug: 'galaxy-buds3-pro', brand: 'Samsung', model: 'Buds3Pro', category: 'Audio', description: 'Adaptive ANC, 24-bit audio, blade design, wireless charging.', price: 249, images: [IMG.earbuds2], tags: ['audio','earbuds','samsung','anc'], newSpec: { sku: 'SAM-B3P', stock: 28, reorder: 6, warranty: 12 } },

  // PRE-OWNED SONY AUDIO (4)
  { type: 'PRE_OWNED', name: 'Sony WH-1000XM3', slug: 'sony-wh-1000xm3-preowned', brand: 'Sony', model: 'WH-1000XM3', category: 'Audio', description: 'Pre-owned WH-1000XM3, Black. Industry ANC, 30h battery, LDAC.', price: 159, images: [IMG.headphones2], tags: ['audio','headphones','anc','sony','pre-owned'], tests: [{category:'Battery',testName:'Battery Life',result:'PASS',value:'28h measured'},{category:'Audio',testName:'ANC Performance',result:'PASS',value:'-32 dB'},{category:'Connectivity',testName:'BT 5.0 / LDAC',result:'PASS',value:'Stable'}], preSpec: { imei: 'SN-WH1000XM3-44120', grade: 'EXCELLENT', score: 8.6, retail: 349, price: 159, depreciation: 0.46, notes: 'Ear pads like new; slight headband wear.' } },
  { type: 'PRE_OWNED', name: 'Sony WH-1000XM4', slug: 'sony-wh-1000xm4-preowned', brand: 'Sony', model: 'WH-1000XM4', category: 'Audio', description: 'Pre-owned WH-1000XM4, Silver. Multipoint BT, wearing sensor, Speak-to-Chat.', price: 219, images: [IMG.headphones3], tags: ['audio','headphones','anc','sony','pre-owned'], tests: [{category:'Battery',testName:'Battery Life',result:'PASS',value:'37h measured'},{category:'Audio',testName:'ANC Performance',result:'PASS',value:'-34 dB'},{category:'Sensors',testName:'Wearing / Speak-to-Chat',result:'PASS',value:'Responsive'}], preSpec: { imei: 'SN-WH1000XM4-77881', grade: 'MINT', score: 9.4, retail: 399, price: 219, depreciation: 0.55, notes: 'Essentially unused, original packaging.' } },
  { type: 'PRE_OWNED', name: 'Sony WH-1000XM5', slug: 'sony-wh-1000xm5-preowned', brand: 'Sony', model: 'WH-1000XM5', category: 'Audio', description: 'Pre-owned WH-1000XM5, Black. Two-chip processor, 8-mic ANC, foldable.', price: 299, images: [IMG.headphones4], tags: ['audio','headphones','anc','sony','flagship','pre-owned'], tests: [{category:'Battery',testName:'Battery Life',result:'PASS',value:'29h measured'},{category:'Audio',testName:'ANC (8-mic)',result:'PASS',value:'-38 dB'}], preSpec: { imei: 'SN-WH1000XM5-90031', grade: 'EXCELLENT', score: 9.0, retail: 399, price: 299, depreciation: 0.75, notes: 'Light handling marks on hinges; cushions perfect.' } },
  { type: 'PRE_OWNED', name: 'Sony NW-A33 Walkman', slug: 'sony-nw-a33-walkman-preowned', brand: 'Sony', model: 'NW-A33', category: 'Audio', description: 'Pre-owned Hi-Res Walkman DAP, 16GB + microSD. S-Master HX, DSEE HX.', price: 139, images: [IMG.dap], tags: ['audio','dap','walkman','sony','hi-res','pre-owned'], tests: [{category:'Battery',testName:'Playback Battery',result:'PASS',value:'24h'},{category:'Audio',testName:'Hi-Res / DSD',result:'PASS',value:'FLAC 24/192 + DSD OK'},{category:'Storage',testName:'microSD Slot',result:'PASS',value:'256GB card reads'}], preSpec: { imei: 'SN-NWA33-20551', grade: 'EXCELLENT', score: 8.4, retail: 249, price: 139, depreciation: 0.56, notes: 'Screen pristine; minor back scuffs.' } },

  // PRE-OWNED OTHER AUDIO (3)
  { type: 'PRE_OWNED', name: 'AirPods Pro (1st Gen)', slug: 'airpods-pro-1-preowned', brand: 'Apple', model: 'MLWK3AM', category: 'Audio', description: 'Pre-owned AirPods Pro 1, case included. Good ANC for the price.', price: 99, images: [IMG.earbuds], tags: ['audio','airpods','apple','pre-owned'], tests: [{category:'Battery',testName:'Case + Buds',result:'WARN',value:'~4h per bud',notes:'Reduced but acceptable.'},{category:'Audio',testName:'ANC',result:'PASS',value:'Functional'}], preSpec: { imei: 'SN-APP1-22118', grade: 'GOOD', score: 7.0, retail: 249, price: 99, depreciation: 0.4, notes: 'Buds show wear; case clean.' } },
  { type: 'PRE_OWNED', name: 'Bose QuietComfort 45', slug: 'bose-qc45-preowned', brand: 'Bose', model: 'QC45', category: 'Audio', description: 'Pre-owned QC45, Triple Black. Legendary comfort, 24h battery.', price: 179, images: [IMG.headphones], tags: ['audio','headphones','bose','pre-owned'], tests: [{category:'Battery',testName:'Runtime',result:'PASS',value:'22h measured'},{category:'Comfort',testName:'Clamp Force + Pads',result:'PASS',value:'Comfortable'}], preSpec: { imei: 'SN-QC45-66021', grade: 'EXCELLENT', score: 8.3, retail: 329, price: 179, depreciation: 0.54, notes: 'Excellent, ear pads fresh.' } },
  { type: 'PRE_OWNED', name: 'JBL Charge 5 Speaker', slug: 'jbl-charge-5-preowned', brand: 'JBL', model: 'Charge5', category: 'Audio', description: 'Pre-owned JBL Charge 5. Waterproof, 20h battery, powerbank function.', price: 109, images: [IMG.speaker], tags: ['audio','speaker','jbl','pre-owned','portable'], tests: [{category:'Battery',testName:'Runtime',result:'PASS',value:'19h measured'},{category:'Durability',testName:'IP67 Seal',result:'PASS',value:'Sealed'}], preSpec: { imei: 'SN-JBL-C5-11283', grade: 'GOOD', score: 7.7, retail: 180, price: 109, depreciation: 0.6, notes: 'Minor scuffs; works perfectly.' } },

  // WEARABLES (5)
  { type: 'NEW', name: 'Apple Watch Ultra 2', slug: 'apple-watch-ultra-2', brand: 'Apple', model: 'MRCH3', category: 'Wearables', description: 'Titanium, 3000 nits, Precision GPS, 72h battery, action button.', price: 799, images: [IMG.watch], tags: ['wearable','watch','apple','rugged'], newSpec: { sku: 'APL-AWU2', stock: 16, reorder: 3, warranty: 12, featured: true } },
  { type: 'NEW', name: 'Samsung Galaxy Watch6 Classic', slug: 'galaxy-watch6-classic', brand: 'Samsung', model: 'SM-R960', category: 'Wearables', description: 'Rotating bezel, WearOS, BIA sensor, sleep coaching.', price: 429, images: [IMG.watch2], tags: ['wearable','watch','samsung','android'], newSpec: { sku: 'SAM-W6-CL', stock: 20, reorder: 4, warranty: 12 } },
  { type: 'PRE_OWNED', name: 'Apple Watch Series 8 45mm', slug: 'apple-watch-s8-45mm-preowned', brand: 'Apple', model: 'MQ8D3', category: 'Wearables', description: 'Pre-owned AW Series 8, GPS, 45mm, Midnight. ECG, SpO2.', price: 279, images: [IMG.watch3], tags: ['wearable','watch','apple','pre-owned'], tests: [{category:'Battery',testName:'Runtime',result:'PASS',value:'18h'},{category:'Sensors',testName:'ECG / SpO2',result:'PASS',value:'Functional'}], preSpec: { imei: 'SN-AWS8-45-44091', grade: 'EXCELLENT', score: 8.5, retail: 429, price: 279, depreciation: 0.65, notes: 'Minor band wear; body clean.' } },
  { type: 'PRE_OWNED', name: 'Garmin Fenix 7 Sapphire', slug: 'garmin-fenix-7-sapphire-preowned', brand: 'Garmin', model: 'Fenix7', category: 'Wearables', description: 'Pre-owned Fenix 7, sapphire solar. Multisport, weeks of battery.', price: 549, images: [IMG.watch], tags: ['wearable','watch','garmin','pre-owned','sport'], tests: [{category:'Battery',testName:'Smartwatch Mode',result:'PASS',value:'14 days'},{category:'Sensors',testName:'GPS + HR',result:'PASS',value:'Accurate'}], preSpec: { imei: 'SN-GAR-F7-99820', grade: 'MINT', score: 9.2, retail: 699, price: 549, depreciation: 0.79, notes: 'Mint, like new.' } },
  { type: 'PRE_OWNED', name: 'Google Pixel Watch 2', slug: 'pixel-watch-2-preowned', brand: 'Google', model: 'PW2', category: 'Wearables', description: 'Pre-owned Pixel Watch 2, Polished Silver. Fitbit health, WearOS.', price: 239, images: [IMG.watch2], tags: ['wearable','watch','google','pre-owned'], tests: [{category:'Battery',testName:'Runtime',result:'PASS',value:'24h'},{category:'Sensors',testName:'EDA + HR',result:'PASS',value:'Functional'}], preSpec: { imei: 'SN-PW2-73021', grade: 'EXCELLENT', score: 8.4, retail: 349, price: 239, depreciation: 0.68, notes: 'Excellent, minor band swap marks.' } },

  // TABLETS (3)
  { type: 'NEW', name: 'iPad Pro 12.9" M2', slug: 'ipad-pro-12-9-m2', brand: 'Apple', model: 'MXN13', category: 'Tablets', description: 'M2 chip, Liquid Retina XDR, ProMotion, Thunderbolt.', price: 1099, images: [IMG.tablet], tags: ['tablet','ipad','apple','creator'], newSpec: { sku: 'APL-IPP-M2', stock: 14, reorder: 3, warranty: 12, featured: true, warrantyOptions: [{months:24,priceUsd:169}] } },
  { type: 'NEW', name: 'Samsung Galaxy Tab S9 Ultra', slug: 'galaxy-tab-s9-ultra', brand: 'Samsung', model: 'SM-X910', category: 'Tablets', description: '14.6" Dynamic AMOLED 2X, S Pen included, Snapdragon 8 Gen 2.', price: 1099, images: [IMG.tablet2], tags: ['tablet','samsung','android'], newSpec: { sku: 'SAM-TS9U', stock: 11, reorder: 2, warranty: 12 } },
  { type: 'PRE_OWNED', name: 'iPad Air 5 64GB', slug: 'ipad-air-5-64gb-preowned', brand: 'Apple', model: 'MYG92', category: 'Tablets', description: 'Pre-owned iPad Air 5, M1 chip, 64GB, Space Gray.', price: 449, images: [IMG.tablet], tags: ['tablet','ipad','apple','pre-owned'], tests: [{category:'Display',testName:'Liquid Retina',result:'PASS',value:'Clean'},{category:'Battery',testName:'Runtime',result:'PASS',value:'9h'}], preSpec: { imei: 'SN-IPA5-64-33021', grade: 'EXCELLENT', score: 8.6, retail: 599, price: 449, depreciation: 0.75, notes: 'Excellent, screen pristine.' } },

  // GAMING (4)
  { type: 'NEW', name: 'PlayStation 5 Slim', slug: 'playstation-5-slim', brand: 'Sony', model: 'CFI-2000', category: 'Gaming', description: 'PS5 Slim disc edition, 1TB SSD, 4K gaming, DualSense controller.', price: 499, images: [IMG.console], tags: ['gaming','console','playstation','sony'], newSpec: { sku: 'SNY-PS5-SLIM', stock: 25, reorder: 5, warranty: 12, featured: true, warrantyOptions: [{months:24,priceUsd:79}] } },
  { type: 'NEW', name: 'Xbox Series X 1TB', slug: 'xbox-series-x-1tb', brand: 'Microsoft', model: 'RRT-00014', category: 'Gaming', description: '4K 60fps, Quick Resume, Game Pass ready, 1TB custom NVMe.', price: 499, images: [IMG.console2], tags: ['gaming','console','xbox','microsoft'], newSpec: { sku: 'MSF-XSX-1TB', stock: 18, reorder: 4, warranty: 12 } },
  { type: 'PRE_OWNED', name: 'Steam Deck OLED 512GB', slug: 'steam-deck-oled-512-preowned', brand: 'Valve', model: 'SteamDeckOLED', category: 'Gaming', description: 'Pre-owned Steam Deck OLED, HDR display, 512GB NVMe.', price: 479, images: [IMG.console], tags: ['gaming','handheld','steam','valve','pre-owned'], tests: [{category:'Battery',testName:'Runtime',result:'PASS',value:'6-8h'},{category:'Display',testName:'OLED HDR',result:'PASS',value:'No burn-in'},{category:'Controls',testName:'Sticks + Trackpads',result:'PASS',value:'All responsive'}], preSpec: { imei: 'SN-SD-OLED-55201', grade: 'MINT', score: 9.3, retail: 649, price: 479, depreciation: 0.74, notes: 'Mint, all accessories.' } },
  { type: 'PRE_OWNED', name: 'Meta Quest 3 128GB', slug: 'meta-quest-3-128gb-preowned', brand: 'Meta', model: 'Quest3', category: 'Gaming', description: 'Pre-owned Quest 3, pancake lenses, full-color passthrough.', price: 379, images: [IMG.vr], tags: ['gaming','vr','meta','pre-owned'], tests: [{category:'Battery',testName:'Runtime',result:'PASS',value:'2.2h'},{category:'Optics',testName:'Pancake Lenses',result:'PASS',value:'Clear'},{category:'Tracking',testName:'Inside-out',result:'PASS',value:'Accurate'}], preSpec: { imei: 'SN-Q3-128-77021', grade: 'EXCELLENT', score: 8.7, retail: 499, price: 379, depreciation: 0.76, notes: 'Excellent, face gasket fresh.' } },

  // MICE (3)
  { type: 'NEW', name: 'Logitech G Pro X Superlight 2', slug: 'logitech-gpx-superlight-2', brand: 'Logitech', model: 'GPX2', category: 'Peripherals', description: '60g ultralight, HERO 2 44K DPI sensor, LightSpeed wireless.', price: 159, images: [IMG.mouse], tags: ['mouse','gaming','logitech','wireless'], newSpec: { sku: 'LOG-GPX2', stock: 40, reorder: 8, warranty: 24, featured: true } },
  { type: 'PRE_OWNED', name: 'Logitech MX Master 2S', slug: 'logitech-mx-master-2s-preowned', brand: 'Logitech', model: 'MX Master 2S', category: 'Peripherals', description: 'Pre-owned MX Master 2S. MagSpeed side-scroll, Flow, 4000 DPI.', price: 64, images: [IMG.mouse], tags: ['mouse','peripheral','logitech','side-scroll','productivity','pre-owned'], tests: [{category:'Buttons',testName:'Primary + Thumb + Gesture',result:'PASS',value:'All responsive'},{category:'Scroll',testName:'MagSpeed + Side-Scroll',result:'PASS',value:'Smooth + free-spin'},{category:'Sensor',testName:'4000 DPI Tracking',result:'PASS',value:'Precise on glass'},{category:'Connectivity',testName:'Flow / Multi-device',result:'PASS',value:'2 devices, Flow seamless'}], preSpec: { imei: 'SN-LOGI-MX2S-90437', grade: 'EXCELLENT', score: 8.7, retail: 99, price: 64, depreciation: 0.65, notes: 'Minimal wear; thumb wheel pristine.' } },
  { type: 'PRE_OWNED', name: 'Acer OMW1WL Wireless Mouse', slug: 'acer-omw1wl-wireless-mouse-preowned', brand: 'Acer', model: 'OMW1WL', category: 'Peripherals', description: 'Pre-owned Acer OMW1WL with side-scroll wheel and programmable thumb buttons.', price: 29, images: [IMG.mouse2], tags: ['mouse','peripheral','acer','side-scroll','pre-owned'], tests: [{category:'Buttons',testName:'Primary + Side Buttons',result:'PASS',value:'All responsive'},{category:'Scroll',testName:'Vertical + Side-Scroll',result:'PASS',value:'Both axes smooth'},{category:'Connectivity',testName:'2.4GHz + Bluetooth',result:'WARN',value:'BT re-pair occasionally',notes:'Reconnects within 2s.'}], preSpec: { imei: 'SN-ACER-OMW1WL-1182', grade: 'GOOD', score: 7.6, retail: 59, price: 29, depreciation: 0.49, notes: 'Light wear on clicks; side-scroll functional.' } },

  // KEYBOARDS (2)
  { type: 'NEW', name: 'Keychron Q1 Pro', slug: 'keychron-q1-pro', brand: 'Keychron', model: 'Q1-Pro', category: 'Peripherals', description: '75% wireless custom mech, gasket mount, hot-swap, QMK/VIA.', price: 199, images: [IMG.keyboard], tags: ['keyboard','mechanical','keychron','wireless'], newSpec: { sku: 'KCN-Q1P', stock: 22, reorder: 4, warranty: 12, featured: true } },
  { type: 'PRE_OWNED', name: 'Razer Huntsman Mini', slug: 'razer-huntsman-mini-preowned', brand: 'Razer', model: 'Huntsman-Mini', category: 'Peripherals', description: 'Pre-owned 60% optical mech, linear switches, Chroma RGB.', price: 59, images: [IMG.keyboard2], tags: ['keyboard','mechanical','razer','pre-owned','60percent'], tests: [{category:'Switches',testName:'All Keys',result:'PASS',value:'All register'},{category:'Lighting',testName:'Chroma RGB',result:'PASS',value:'All zones OK'}], preSpec: { imei: 'SN-RZ-HM-44021', grade: 'GOOD', score: 7.4, retail: 99, price: 59, depreciation: 0.6, notes: 'Clean, keycaps shine on WASD.' } },

  // CAMERAS (3)
  { type: 'NEW', name: 'Sony A7 IV Body', slug: 'sony-a7-iv-body', brand: 'Sony', model: 'ILCE-7M4', category: 'Cameras', description: '33MP full-frame, 4K60, real-time AF, hybrid for photo + video.', price: 2499, images: [IMG.camera], tags: ['camera','mirrorless','sony','fullframe'], newSpec: { sku: 'SNY-A7IV', stock: 6, reorder: 2, warranty: 24, featured: true, warrantyOptions: [{months:48,priceUsd:299}] } },
  { type: 'PRE_OWNED', name: 'Fujifilm X-T4 Body', slug: 'fujifilm-xt4-body-preowned', brand: 'Fujifilm', model: 'X-T4', category: 'Cameras', description: 'Pre-owned X-T4, 26MP APS-C, IBIS, 4K60. Film simulations.', price: 1199, images: [IMG.camera2], tags: ['camera','mirrorless','fujifilm','pre-owned','aps-c'], tests: [{category:'Sensor',testName:'Shutter Count',result:'PASS',value:'8,400 actuations'},{category:'IBIS',testName:'Stabilization',result:'PASS',value:'6.5 stops'}], preSpec: { imei: 'SN-XT4-88201', grade: 'EXCELLENT', score: 8.6, retail: 1699, price: 1199, depreciation: 0.71, notes: 'Excellent, minor grip wear.' } },
  { type: 'PRE_OWNED', name: 'GoPro HERO12 Black', slug: 'gopro-hero12-black-preowned', brand: 'GoPro', model: 'HERO12', category: 'Cameras', description: 'Pre-owned HERO12, 5.3K60, HyperSmooth 6, waterproof to 10m.', price: 329, images: [IMG.camera], tags: ['camera','action','gopro','pre-owned','waterproof'], tests: [{category:'Durability',testName:'Waterproof Seal',result:'PASS',value:'Sealed'},{category:'Stabilization',testName:'HyperSmooth 6',result:'PASS',value:'Smooth'}], preSpec: { imei: 'SN-HERO12-66010', grade: 'MINT', score: 9.0, retail: 399, price: 329, depreciation: 0.82, notes: 'Mint, all mounts included.' } },

  // SMART HOME (2)
  { type: 'NEW', name: 'Sonos Era 300', slug: 'sonos-era-300', brand: 'Sonos', model: 'Era300', category: 'Smart Home', description: 'Spatial audio speaker, Dolby Atmos, Wi-Fi 6, Trueplay tuning.', price: 449, images: [IMG.speaker], tags: ['smarthome','speaker','sonos','spatial'], newSpec: { sku: 'SNS-ERA300', stock: 15, reorder: 3, warranty: 12 } },
  { type: 'PRE_OWNED', name: 'Apple HomePod 2', slug: 'apple-homepod-2-preowned', brand: 'Apple', model: 'MQJ83', category: 'Smart Home', description: 'Pre-owned HomePod 2. Spatial Audio, temperature/humidity sensor, Matter.', price: 239, images: [IMG.speaker2], tags: ['smarthome','speaker','apple','pre-owned'], tests: [{category:'Audio',testName:'Spatial Audio',result:'PASS',value:'Full range'},{category:'Sensors',testName:'Temp + Humidity',result:'PASS',value:'Functional'}], preSpec: { imei: 'SN-HPS2-33091', grade: 'EXCELLENT', score: 8.5, retail: 299, price: 239, depreciation: 0.8, notes: 'Excellent, mesh fabric clean.' } },
];

async function main() {
  console.log(`🌱 Seeding ${products.length} products…`);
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

  const passwordHash = await bcrypt.hash('Admin#1234', 10);
  const aliceHash = await bcrypt.hash('Alice#1234', 10);

  const admin = await prisma.user.upsert({ where: { email: 'admin@revivegadget.test' }, update: {}, create: { email: 'admin@revivegadget.test', passwordHash, fullName: 'Site Admin', role: 'ADMIN', cart: { create: {} } } });
  const alice = await prisma.user.upsert({ where: { email: 'alice@revivegadget.test' }, update: {}, create: { email: 'alice@revivegadget.test', passwordHash: aliceHash, fullName: 'Alice Buyer', role: 'CUSTOMER', phone: '+1-555-0100', cart: { create: {} }, addresses: { create: [{ label: 'Home', line1: '742 Evergreen Terrace', city: 'Springfield', state: 'OR', postalCode: '97403', country: 'US', isDefault: true }] } }, include: { cart: true } });

  for (const p of products) {
    const created = await prisma.product.create({
      data: {
        type: p.type, status: 'ACTIVE', name: p.name, slug: p.slug, brand: p.brand, model: p.model, category: p.category,
        description: p.description, basePrice: p.price, images: p.images, tags: p.tags,
        ...(p.type === 'NEW' && p.newSpec ? { newDetail: { create: { sku: p.newSpec.sku, stockQuantity: p.newSpec.stock, reorderThreshold: p.newSpec.reorder, warrantyMonths: p.newSpec.warranty, ...(p.newSpec.msrp ? { msrp: p.newSpec.msrp } : {}), warrantyOptions: p.newSpec.warrantyOptions ?? [], isFeatured: p.newSpec.featured ?? false } } } : {}),
        ...(p.type === 'PRE_OWNED' && p.preSpec ? { preownedDetail: { create: { imeiOrSerial: p.preSpec.imei, conditionGrade: p.preSpec.grade, conditionScore: p.preSpec.score, originalRetail: p.preSpec.retail, currentPrice: p.preSpec.price, depreciationFactor: p.preSpec.depreciation, gradedBy: admin.fullName, gradingNotes: p.preSpec.notes, gradedAt: new Date() } } } : {}),
      },
    });
    if (p.type === 'PRE_OWNED' && p.tests?.length) {
      await prisma.testingRecord.createMany({ data: p.tests.map((t) => ({ productId: created.id, category: t.category, testName: t.testName, result: t.result, ...(t.value ? { measuredValue: t.value } : {}), ...(t.notes ? { notes: t.notes } : {}), testedBy: admin.fullName })) });
    }
    if (p.type === 'PRE_OWNED' && p.preSpec) {
      await prisma.priceHistory.create({ data: { productId: created.id, previousPrice: p.preSpec.price, newPrice: p.preSpec.price, reason: 'initial_grading', changedBy: admin.id } });
    }
  }

  const cartItem = await prisma.product.findFirst({ where: { slug: 'iphone-14-pro-256gb-preowned' } });
  if (cartItem && alice.cart) {
    await prisma.cartItem.create({ data: { cartId: alice.cart.id, productId: cartItem.id, quantity: 1 } });
  }

  const newCount = products.filter((p) => p.type === 'NEW').length;
  const preCount = products.filter((p) => p.type === 'PRE_OWNED').length;
  console.log(`✅ Seed complete: ${products.length} products (${newCount} new, ${preCount} pre-owned).`);
  console.log('   Admin  : admin@revivegadget.test / Admin#1234');
  console.log('   Customer: alice@revivegadget.test / Alice#1234');
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(async () => { await prisma.$disconnect(); });
