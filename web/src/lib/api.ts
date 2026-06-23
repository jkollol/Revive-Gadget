import type {
  CartView,
  OrderView,
  ProductListResponse,
  Product,
  User,
  TestingRecordView,
  PriceHistoryView,
} from './types';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';
const TOKEN_KEY = 'gh_access_token';

export class ApiError extends Error {
  status: number;
  details?: unknown;
  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null) {
  if (typeof window === 'undefined') return;
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

interface RequestOptions {
  method?: string;
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined>;
  auth?: boolean;
}

async function request<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, query, auth = true } = opts;
  const url = new URL(API_URL + path);
  if (query) {
    Object.entries(query).forEach(([k, v]) => {
      if (v !== undefined && v !== '') url.searchParams.set(k, String(v));
    });
  }

  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(url.toString(), {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    credentials: 'include',
  });

  const text = await res.text();
  const json = text ? JSON.parse(text) : null;

  if (!res.ok) {
    const message = json?.error?.message ?? `Request failed (${res.status})`;
    throw new ApiError(res.status, message, json?.error?.details);
  }

  return json as T;
}

// ---------- Auth ----------
export const api = {
  async register(input: { email: string; password: string; fullName: string; phone?: string }) {
    const r = await request<{ user: User; accessToken: string }>('/auth/register', {
      method: 'POST',
      body: input,
      auth: false,
    });
    setToken(r.accessToken);
    return r;
  },
  async login(input: { email: string; password: string }) {
    const r = await request<{ user: User; accessToken: string }>('/auth/login', {
      method: 'POST',
      body: input,
      auth: false,
    });
    setToken(r.accessToken);
    return r;
  },
  async logout() {
    setToken(null);
    try {
      await request('/auth/logout', { method: 'POST' });
    } catch {
      /* ignore — token already cleared client-side */
    }
  },
  async me() {
    return request<{ data: User }>('/auth/me');
  },
  async refresh() {
    const r = await request<{ accessToken: string }>('/auth/refresh', { method: 'POST' });
    setToken(r.accessToken);
    return r;
  },

  // ---------- Products ----------
  listProducts(query: Record<string, string | number | boolean | undefined> = {}) {
    return request<ProductListResponse>('/products', { query });
  },
  getProduct(slug: string) {
    return request<{ data: Product }>(`/products/${slug}`);
  },
  getTestingHistory(id: string) {
    return request<{ data: TestingRecordView[] }>(`/products/${id}/testing-history`);
  },
  getPriceHistory(id: string) {
    return request<{ data: PriceHistoryView[] }>(`/products/${id}/price-history`);
  },
  createProduct(body: unknown) {
    return request<{ data: Product }>('/products', { method: 'POST', body });
  },
  reprice(id: string, body: { reason?: string; marketSignal?: number }) {
    return request<{ data: unknown }>(`/products/${id}/reprice`, { method: 'POST', body });
  },
  addTestingRecord(id: string, body: unknown) {
    return request<{ data: TestingRecordView }>(`/products/${id}/testing-records`, {
      method: 'POST',
      body,
    });
  },

  // ---------- Cart ----------
  getCart() {
    return request<{ data: CartView }>('/cart');
  },
  addToCart(productId: string, quantity = 1) {
    return request<{ data: CartView }>('/cart/items', { method: 'POST', body: { productId, quantity } });
  },
  updateCartItem(productId: string, quantity: number) {
    return request<{ data: CartView }>(`/cart/items/${productId}`, {
      method: 'PATCH',
      body: { quantity },
    });
  },
  removeCartItem(productId: string) {
    return request<{ data: CartView }>(`/cart/items/${productId}`, { method: 'DELETE' });
  },

  // ---------- Orders ----------
  createOrder(body: unknown) {
    return request<{ data: OrderView }>('/orders', { method: 'POST', body });
  },
  listOrders() {
    return request<{ data: OrderView[] }>('/orders');
  },
  getOrder(id: string) {
    return request<{ data: OrderView }>(`/orders/${id}`);
  },
  cancelOrder(id: string) {
    return request<{ data: OrderView }>(`/orders/${id}/cancel`, { method: 'POST' });
  },
};
