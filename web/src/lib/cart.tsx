import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import { api } from './api';
import { useAuth } from './auth';
import type { CartView } from './types';

interface CartContextValue {
  cart: CartView | null;
  loading: boolean;
  refresh: () => Promise<void>;
  add: (productId: string, quantity?: number) => Promise<void>;
  update: (productId: string, quantity: number) => Promise<void>;
  remove: (productId: string) => Promise<void>;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [cart, setCart] = useState<CartView | null>(null);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!user) {
      setCart(null);
      return;
    }
    setLoading(true);
    try {
      const res = await api.getCart();
      setCart(res.data);
    } catch {
      setCart(null);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const add = async (productId: string, quantity = 1) => {
    const res = await api.addToCart(productId, quantity);
    setCart(res.data);
  };

  const update = async (productId: string, quantity: number) => {
    const res = await api.updateCartItem(productId, quantity);
    setCart(res.data);
  };

  const remove = async (productId: string) => {
    const res = await api.removeCartItem(productId);
    setCart(res.data);
  };

  return (
    <CartContext.Provider value={{ cart, loading, refresh, add, update, remove }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
