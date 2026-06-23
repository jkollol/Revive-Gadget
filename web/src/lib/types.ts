export type ProductType = 'NEW' | 'PRE_OWNED';
export type ProductStatus = 'DRAFT' | 'ACTIVE' | 'ARCHIVED' | 'OUT_OF_STOCK';
export type ConditionGrade = 'MINT' | 'EXCELLENT' | 'GOOD' | 'FAIR';
export type TestResult = 'PASS' | 'WARN' | 'FAIL' | 'NOT_APPLICABLE';
export type UserRole = 'CUSTOMER' | 'ADMIN';
export type OrderStatus =
  | 'PENDING_PAYMENT'
  | 'PAID'
  | 'PROCESSING'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'REFUNDED';
export type PaymentStatus =
  | 'PENDING'
  | 'AUTHORIZED'
  | 'PAID'
  | 'FAILED'
  | 'REFUNDED'
  | 'PARTIALLY_REFUNDED';

export interface NewDetail {
  sku: string;
  stockQuantity: number;
  reorderThreshold: number;
  msrp: number | null;
  warrantyMonths: number;
  warrantyOptions: Array<{ months: number; priceUsd: number }>;
  isFeatured: boolean;
}

export interface PreownedDetail {
  imeiOrSerial: string;
  conditionGrade: ConditionGrade;
  conditionScore: number;
  originalRetail: number;
  currentPrice: number;
  depreciationFactor: number;
  isSold: boolean;
  gradedBy: string | null;
  gradingNotes: string | null;
}

export interface Product {
  id: string;
  type: ProductType;
  status: ProductStatus;
  name: string;
  slug: string;
  brand: string;
  model: string;
  category: string;
  description: string;
  images: string[];
  tags: string[];
  currency: string;
  price: number;
  newDetail: NewDetail | null;
  preownedDetail: PreownedDetail | null;
}

export interface ProductListResponse {
  data: Product[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface CartItemView {
  id: string;
  productId: string;
  slug: string;
  name: string;
  type: ProductType;
  brand: string;
  image: string | null;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  stockOrAvailability: number | 'sold' | 'available';
}

export interface CartView {
  id: string;
  items: CartItemView[];
  summary: { subtotal: number; tax: number; total: number; itemCount: number };
  updatedAt: string;
}

export interface OrderItemView {
  id: string;
  productId: string;
  productName: string;
  productType: ProductType;
  quantity: number;
  unitPrice: number;
  warrantySelected: { months: number; priceUsd: number } | null;
  conditionSnapshot: ConditionGrade | null;
  lineTotal: number;
}

export interface OrderView {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: string | null;
  paymentRef: string | null;
  subtotal: number;
  discount: number;
  tax: number;
  shipping: number;
  total: number;
  currency: string;
  shippingAddress: AddressSnapshot;
  billingAddress: AddressSnapshot | null;
  notes: string | null;
  placedAt: string | null;
  paidAt: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  items: OrderItemView[];
  createdAt: string;
}

export interface AddressSnapshot {
  fullName: string;
  line1: string;
  line2?: string;
  city: string;
  state?: string;
  postalCode: string;
  country: string;
  phone?: string;
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  phone?: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface TestingRecordView {
  id: string;
  category: string;
  testName: string;
  result: TestResult;
  measuredValue: string | null;
  notes: string | null;
  testedBy: string | null;
  testedAt: string;
}

export interface PriceHistoryView {
  id: string;
  previousPrice: number;
  newPrice: number;
  reason: string;
  changedBy: string | null;
  changedAt: string;
}
