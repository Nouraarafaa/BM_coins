'use client';

import { createContext, useContext } from 'react';
import type {
  CartItem,
  Category,
  FlyingItemPayload,
  Product,
  SpotPriceState,
} from '../types';

export interface StoreContextValue {
  spot: SpotPriceState;
  previousSpotPrice: number;
  spotTrend: 'up' | 'down' | 'flat';
  secondsAgo: number;
  isLivePaused: boolean;
  toggleLivePaused: () => void;
  simulateSpotTick: (deltaOverride?: number) => void;
  categories: Category[];
  products: Product[];
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (
    productId: string,
    quantity?: number,
    originRect?: { x: number; y: number }
  ) => void;
  updateCartQty: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  flyingItems: FlyingItemPayload[];
  toastMessage: string | null;
  activeCategory: string;
  setActiveCategory: (slug: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  favorites: string[];
  favoritesCount: number;
  isFavorite: (productId: string) => boolean;
  toggleFavorite: (productId: string) => void;
  clearFavorites: () => void;
}

export const StoreContext = createContext<StoreContextValue | undefined>(
  undefined
);

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}

