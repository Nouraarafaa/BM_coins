import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { INITIAL_SPOT_STATE } from '../data/mockData';
import { bullionApi } from '../services/bullionApi';
import type {
  CartItem,
  Category,
  FlyingItemPayload,
  Product,
  SpotPriceState,
} from '../types';
import { calculateProductUnitPrice, roundUsd } from '../utils/pricing';
import { StoreContext } from './storeContextDef';

const CART_STORAGE_KEY = 'bmcoins_cart_v1';

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [spot, setSpot] = useState<SpotPriceState>(INITIAL_SPOT_STATE);
  const [previousSpotPrice, setPreviousSpotPrice] = useState<number>(
    INITIAL_SPOT_STATE.priceUsdOz
  );
  const [spotTrend, setSpotTrend] = useState<'up' | 'down' | 'flat'>('up');
  const [secondsAgo, setSecondsAgo] = useState<number>(0);
  const [isLivePaused, setIsLivePaused] = useState<boolean>(false);

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [flyingItems, setFlyingItems] = useState<FlyingItemPayload[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) return JSON.parse(saved) as CartItem[];
    } catch {
      // ignore storage errors
    }
    return [];
  });

  // Load initial mock catalog via API abstraction
  useEffect(() => {
    let active = true;
    Promise.all([bullionApi.getCategories(), bullionApi.getProducts()]).then(
      ([cats, prods]) => {
        if (!active) return;
        setCategories(cats);
        setProducts(prods);
      }
    );
    return () => {
      active = false;
    };
  }, []);

  // Persist cart to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  const simulateSpotTick = useCallback((deltaOverride?: number) => {
    setSpot((prev) => {
      if (prev.isFrozen && deltaOverride === undefined) return prev;
      // Small realistic intraday move (-$0.14 to +$0.16)
      const randomDelta =
        deltaOverride !== undefined
          ? deltaOverride
          : Math.round((Math.random() * 0.28 - 0.13) * 100) / 100;
      const delta = randomDelta === 0 ? 0.03 : randomDelta;
      const nextPrice = Math.max(15, roundUsd(prev.priceUsdOz + delta));
      const changeUsd = roundUsd(nextPrice - prev.previousClose);
      const changePercent = roundUsd((changeUsd / prev.previousClose) * 100);

      setPreviousSpotPrice(prev.priceUsdOz);
      setSpotTrend(
        nextPrice > prev.priceUsdOz
          ? 'up'
          : nextPrice < prev.priceUsdOz
          ? 'down'
          : 'flat'
      );
      setSecondsAgo(0);

      return {
        ...prev,
        priceUsdOz: nextPrice,
        high24h: Math.max(prev.high24h, nextPrice),
        low24h: Math.min(prev.low24h, nextPrice),
        changeUsd,
        changePercent,
        updatedAt: Date.now(),
      };
    });
  }, []);

  // Live mock feed tick every 7s + 1s "Updated Xs ago" counter
  useEffect(() => {
    const secTimer = window.setInterval(() => {
      setSecondsAgo((s) => s + 1);
    }, 1000);

    const tickTimer = window.setInterval(() => {
      if (!isLivePaused) {
        simulateSpotTick();
      }
    }, 7000);

    return () => {
      window.clearInterval(secTimer);
      window.clearInterval(tickTimer);
    };
  }, [isLivePaused, simulateSpotTick]);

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
      setCart((prev) => {
        const existing = prev.find((item) => item.productId === productId);
        if (existing) {
          return prev.map((item) =>
            item.productId === productId
              ? { ...item, quantity: item.quantity + quantity }
              : item
          );
        }
        return [
          ...prev,
          { productId, quantity, addedAt: Date.now() },
        ];
      });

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
    if (quantity <= 0) {
      setCart((prev) => prev.filter((i) => i.productId !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId ? { ...item, quantity } : item
      )
    );
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((acc, item) => acc + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(() => {
    return roundUsd(
      cart.reduce((sum, item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) return sum;
        const { unitPrice } = calculateProductUnitPrice(
          product,
          spot.priceUsdOz,
          item.quantity,
          spot.globalMarkupPercent
        );
        return sum + unitPrice * item.quantity;
      }, 0)
    );
  }, [cart, products, spot.priceUsdOz, spot.globalMarkupPercent]);

  return (
    <StoreContext.Provider
      value={{
        spot,
        previousSpotPrice,
        spotTrend,
        secondsAgo,
        isLivePaused,
        toggleLivePaused,
        simulateSpotTick,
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
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};
