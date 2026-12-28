'use client';

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { bullionApi } from '../services/bullionApi';
import type {
  CartItem,
  Category,
  FlyingItemPayload,
  Product,
  SpotPriceState,
  StoreConfig,
} from '../types';
import { getProductUnitPriceForQty, roundUsd } from '../utils/pricing';
import { StoreContext } from './storeContextDef';

const CART_STORAGE_KEY = 'bmcoins_cart_v1';
const FAVORITES_STORAGE_KEY = 'bmcoins_favorites_v1';
const LIVE_POLL_INTERVAL_MS = 15_000;
const EMPTY_CART: CartItem[] = [];
const EMPTY_FAVORITES: string[] = [];

const EMPTY_SPOT_STATE: SpotPriceState = {
  metal: 'XAG',
  priceUsdOz: 0,
  priceUsdGram: 0,
  priceUsdKg: 0,
  previousClose: 0,
  open24h: 0,
  high24h: 0,
  low24h: 0,
  changeUsd: 0,
  changePercent: 0,
  provider: 'Connecting…',
  isFrozen: false,
  updatedAt: 0,
};

const DEFAULT_STORE_CONFIG: StoreConfig = {
  brandName: 'BMcoins',
  whatsappNumber: '',
  supportPhone: '',
  supportEmail: 'desk@bmcoins.com',
  priceLockMinutes: 10,
  checkoutDisclaimer:
    'Final price, insured shipping options, and applicable sales tax will be confirmed by our US sales desk.',
};

function createStorageStore<T>(key: string, emptyValue: T) {
  const listeners = new Set<() => void>();
  let cachedRaw: string | null = null;
  let cachedParsed: T = emptyValue;

  const read = (): T => {
    if (typeof window === 'undefined') return emptyValue;
    try {
      const raw = localStorage.getItem(key);
      if (raw === cachedRaw) return cachedParsed;
      cachedRaw = raw;
      cachedParsed = raw ? (JSON.parse(raw) as T) : emptyValue;
      return cachedParsed;
    } catch {
      return emptyValue;
    }
  };

  const write = (nextValue: T): void => {
    try {
      const raw = JSON.stringify(nextValue);
      cachedRaw = raw;
      cachedParsed = nextValue;
      localStorage.setItem(key, raw);
    } catch {
      // ignore storage errors
    }
    listeners.forEach((listener) => listener());
  };

  const subscribe = (listener: () => void): (() => void) => {
    listeners.add(listener);
    const onStorage = (e: StorageEvent) => {
      if (e.key === key) {
        cachedRaw = null;
        listener();
      }
    };
    window.addEventListener('storage', onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener('storage', onStorage);
    };
  };

  const getServerSnapshot = (): T => emptyValue;

  return { read, write, subscribe, getServerSnapshot };
}

const cartStorage = createStorageStore<CartItem[]>(CART_STORAGE_KEY, EMPTY_CART);
const favoritesStorage = createStorageStore<string[]>(
  FAVORITES_STORAGE_KEY,
  EMPTY_FAVORITES
);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [storeConfig, setStoreConfig] =
    useState<StoreConfig>(DEFAULT_STORE_CONFIG);
  const [spot, setSpot] = useState<SpotPriceState>(EMPTY_SPOT_STATE);
  const [previousSpotPrice, setPreviousSpotPrice] = useState<number>(0);
  const [spotTrend, setSpotTrend] = useState<'up' | 'down' | 'flat'>('flat');
  const [secondsAgo, setSecondsAgo] = useState<number>(0);
  const [isLivePaused, setIsLivePaused] = useState<boolean>(false);

  const [isLoadingCatalog, setIsLoadingCatalog] = useState<boolean>(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [flyingItems, setFlyingItems] = useState<FlyingItemPayload[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const lastSpotPriceRef = useRef<number>(0);
  const catalogLoadedRef = useRef<boolean>(false);

  const cart = useSyncExternalStore(
    cartStorage.subscribe,
    cartStorage.read,
    cartStorage.getServerSnapshot
  );

  const favorites = useSyncExternalStore(
    favoritesStorage.subscribe,
    favoritesStorage.read,
    favoritesStorage.getServerSnapshot
  );

  const applySpotUpdate = useCallback((nextSpot: SpotPriceState) => {
    const prevPrice = lastSpotPriceRef.current;
    if (prevPrice > 0) {
      setPreviousSpotPrice(prevPrice);
      setSpotTrend(
        nextSpot.priceUsdOz > prevPrice
          ? 'up'
          : nextSpot.priceUsdOz < prevPrice
          ? 'down'
          : 'flat'
      );
    } else {
      setPreviousSpotPrice(nextSpot.priceUsdOz);
      setSpotTrend(nextSpot.changeUsd >= 0 ? 'up' : 'down');
    }
    lastSpotPriceRef.current = nextSpot.priceUsdOz;
    setSpot(nextSpot);
    setSecondsAgo(0);
  }, []);

  const hydrateCatalog = useCallback(async (): Promise<boolean> => {
    const [cfgRes, liveRes, catsRes, prodsRes] = await Promise.allSettled([
      bullionApi.getStoreConfig(),
      bullionApi.getLivePrices(),
      bullionApi.getCategories(),
      bullionApi.getProducts(),
    ]);

    if (cfgRes.status === 'fulfilled') {
      setStoreConfig(cfgRes.value);
    }
    if (liveRes.status === 'fulfilled' && liveRes.value?.spot) {
      applySpotUpdate(liveRes.value.spot);
    }

    if (catsRes.status === 'fulfilled' && prodsRes.status === 'fulfilled') {
      setCategories(catsRes.value);
      setProducts(prodsRes.value);
      catalogLoadedRef.current =
        catsRes.value.length > 0 || prodsRes.value.length > 0;
      setCatalogError(null);
      return true;
    }

    setCatalogError(
      'Unable to reach the live bullion feed right now. Retrying automatically…'
    );
    return false;
  }, [applySpotUpdate]);

  // Hydrate storefront config, live spot, categories, and products from Django API
  useEffect(() => {
    let active = true;
    Promise.allSettled([
      bullionApi.getStoreConfig(),
      bullionApi.getLivePrices(),
      bullionApi.getCategories(),
      bullionApi.getProducts(),
    ])
      .then(([cfgRes, liveRes, catsRes, prodsRes]) => {
        if (!active) return;
        if (cfgRes.status === 'fulfilled') {
          setStoreConfig(cfgRes.value);
        }
        if (liveRes.status === 'fulfilled' && liveRes.value?.spot) {
          applySpotUpdate(liveRes.value.spot);
        }
        if (catsRes.status === 'fulfilled' && prodsRes.status === 'fulfilled') {
          setCategories(catsRes.value);
          setProducts(prodsRes.value);
          catalogLoadedRef.current =
            catsRes.value.length > 0 || prodsRes.value.length > 0;
          setCatalogError(null);
        } else {
          setCatalogError(
            'Unable to reach the live bullion feed right now. Retrying automatically…'
          );
        }
      })
      .finally(() => {
        if (active) setIsLoadingCatalog(false);
      });

    return () => {
      active = false;
    };
  }, [applySpotUpdate]);

  const refreshLivePrices = useCallback(async () => {
    if (!catalogLoadedRef.current) {
      await hydrateCatalog();
      return;
    }

    try {
      const live = await bullionApi.getLivePrices();
      if (live?.spot) {
        applySpotUpdate(live.spot);
      }
      if (live?.products) {
        setProducts((prev) =>
          prev.map((prod) => {
            const update = live.products[prod.id];
            if (!update) return prod;
            return {
              ...prod,
              unitPrice: update.unitPrice,
              status: update.status,
              isOrderable: update.isOrderable,
              tiers: update.tiers,
            };
          })
        );
      }
      setCatalogError(null);
    } catch {
      // Keep last known prices silently on transient network glitches
    }
  }, [applySpotUpdate, hydrateCatalog]);

  // Real 15s live price polling (pauses when tab is hidden or user pauses live updates)
  useEffect(() => {
    const secTimer = window.setInterval(() => {
      setSecondsAgo((s) => s + 1);
    }, 1000);

    const pollTimer = window.setInterval(() => {
      if (!isLivePaused && document.visibilityState === 'visible') {
        void refreshLivePrices();
      }
    }, LIVE_POLL_INTERVAL_MS);

    const onVisibilityChange = () => {
      if (!isLivePaused && document.visibilityState === 'visible') {
        void refreshLivePrices();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      window.clearInterval(secTimer);
      window.clearInterval(pollTimer);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [isLivePaused, refreshLivePrices]);

  const toggleLivePaused = useCallback(() => {
    setIsLivePaused((p) => !p);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((current) => (current === msg ? null : current));
    }, 2800);
  }, []);

  const addToCart = useCallback(
    (
      productId: string,
      quantity = 1,
      originRect?: { x: number; y: number }
    ) => {
      const product = products.find((p) => p.id === productId);
      if (product && !product.isOrderable) {
        showToast(`${product.shortName} is currently unavailable to order.`);
        return;
      }

      const current = cartStorage.read();
      const existing = current.find((item) => item.productId === productId);
      const nextCart = existing
        ? current.map((item) =>
            item.productId === productId
              ? { ...item, quantity: item.quantity + quantity }
              : item
          )
        : [...current, { productId, quantity, addedAt: Date.now() }];
      cartStorage.write(nextCart);

      if (originRect) {
        const id = `${productId}-${Date.now()}`;
        setFlyingItems((prev) => [
          ...prev,
          {
            id,
            x: originRect.x,
            y: originRect.y,
            label: product?.shortName ?? 'Silver Bullion',
          },
        ]);
        window.setTimeout(() => {
          setFlyingItems((prev) => prev.filter((f) => f.id !== id));
        }, 750);
      }

      if (product) {
        showToast(`Added ${quantity} × ${product.shortName}`);
      }
    },
    [products, showToast]
  );

  const updateCartQty = useCallback((productId: string, quantity: number) => {
    const current = cartStorage.read();
    if (quantity <= 0) {
      cartStorage.write(current.filter((i) => i.productId !== productId));
      return;
    }
    cartStorage.write(
      current.map((item) =>
        item.productId === productId ? { ...item, quantity } : item
      )
    );
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    cartStorage.write(
      cartStorage.read().filter((item) => item.productId !== productId)
    );
  }, []);

  const clearCart = useCallback(() => {
    cartStorage.write([]);
  }, []);

  const isFavorite = useCallback(
    (productId: string) => favorites.includes(productId),
    [favorites]
  );

  const toggleFavorite = useCallback(
    (productId: string) => {
      const current = favoritesStorage.read();
      const exists = current.includes(productId);
      const next = exists
        ? current.filter((id) => id !== productId)
        : [...current, productId];
      favoritesStorage.write(next);

      const product = products.find((p) => p.id === productId);
      if (product) {
        showToast(
          exists
            ? `Removed ${product.shortName} from Favourites`
            : `Saved ${product.shortName} to Favourites`
        );
      }
    },
    [products, showToast]
  );

  const clearFavorites = useCallback(() => {
    favoritesStorage.write([]);
  }, []);

  const favoritesCount = favorites.length;

  const cartCount = useMemo(
    () => cart.reduce((acc, item) => acc + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(() => {
    return roundUsd(
      cart.reduce((sum, item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) return sum;
        const { unitPrice } = getProductUnitPriceForQty(product, item.quantity);
        return sum + unitPrice * item.quantity;
      }, 0)
    );
  }, [cart, products]);

  return (
    <StoreContext.Provider
      value={{
        storeConfig,
        spot,
        previousSpotPrice,
        spotTrend,
        secondsAgo,
        isLivePaused,
        toggleLivePaused,
        refreshLivePrices,
        isLoadingCatalog,
        catalogError,
        categories,
        products,
        cart,
        cartCount,
        cartSubtotal,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        flyingItems,
        toastMessage,
        showToast,
        activeCategory,
        setActiveCategory,
        searchQuery,
        setSearchQuery,
        favorites,
        favoritesCount,
        isFavorite,
        toggleFavorite,
        clearFavorites,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};
