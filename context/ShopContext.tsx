'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import Toast from '@/components/ui/Toast';

export type PanelKind = 'bag' | 'wishlist';

export interface CartItem {
  productId: number;
  color: string;
  size?: string;
  qty: number;
}

interface ToastAction {
  label: string;
  onClick: () => void;
}

interface AddOptions {
  size?: string;
  qty?: number;
  /** Skip the "Added to bag" toast (used for bulk adds and Buy It Now). */
  silent?: boolean;
}

interface ShopContextValue {
  cart: CartItem[];
  wishlist: number[];
  cartCount: number;
  panel: PanelKind | null;
  setPanel: (panel: PanelKind | null) => void;
  addToCart: (productId: number, color: string, options?: AddOptions) => void;
  removeFromCart: (productId: number, color: string, size?: string) => void;
  changeQty: (productId: number, color: string, size: string | undefined, delta: number) => void;
  toggleWishlist: (productId: number) => void;
  isWished: (productId: number) => boolean;
  showToast: (message: string, action?: ToastAction) => void;
  hydrated: boolean;
}

const STORAGE_KEY = 'vyro:shop:v1';

// Demo seed for a first visit only, so the header badges match the design (3 and 2).
// Updated to use product IDs that exist in the public API (product 44)
const SEED_CART: CartItem[] = [
  { productId: 44, color: 'Black', size: 'M', qty: 1 },
];
const SEED_WISHLIST = [44];

const sameLine = (i: CartItem, productId: number, color: string, size?: string) =>
  i.productId === productId && i.color === color && i.size === size;

const ShopContext = createContext<ShopContextValue | null>(null);

export function ShopProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [panel, setPanel] = useState<PanelKind | null>(null);
  const [toast, setToast] = useState<{ message: string; action?: ToastAction } | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const data = JSON.parse(raw) as { cart?: CartItem[]; wishlist?: number[] };
        if (Array.isArray(data.cart)) setCart(data.cart);
        if (Array.isArray(data.wishlist)) setWishlist(data.wishlist);
      } else {
        setCart(SEED_CART);
        setWishlist(SEED_WISHLIST);
      }
    } catch {
      /* ignore corrupted storage */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ cart, wishlist }));
    } catch {
      /* storage may be unavailable */
    }
  }, [cart, wishlist, hydrated]);

  const dismissToast = useCallback(() => setToast(null), []);

  const showToast = useCallback((message: string, action?: ToastAction) => {
    setToast({ message, action });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), action ? 4500 : 2200);
  }, []);

  const addToCart = useCallback(
    (productId: number, color: string, options: AddOptions = {}) => {
      const qty = Math.max(1, options.qty ?? 1);
      setCart((prev) => {
        const found = prev.find((i) => sameLine(i, productId, color, options.size));
        if (found) return prev.map((i) => (i === found ? { ...i, qty: i.qty + qty } : i));
        return [...prev, { productId, color, size: options.size, qty }];
      });
      if (!options.silent) {
        showToast('Added to bag', { label: 'View bag', onClick: () => setPanel('bag') });
      }
    },
    [showToast],
  );

  const removeFromCart = useCallback((productId: number, color: string, size?: string) => {
    setCart((prev) => prev.filter((i) => !sameLine(i, productId, color, size)));
  }, []);

  const changeQty = useCallback(
    (productId: number, color: string, size: string | undefined, delta: number) => {
      setCart((prev) =>
        prev
          .map((i) => (sameLine(i, productId, color, size) ? { ...i, qty: i.qty + delta } : i))
          .filter((i) => i.qty > 0),
      );
    },
    [],
  );

  // The toast is fired outside the state updater so the updater stays pure (Strict Mode safe).
  const toggleWishlist = useCallback(
    (productId: number) => {
      const has = wishlist.includes(productId);
      setWishlist((prev) =>
        has ? prev.filter((id) => id !== productId) : prev.includes(productId) ? prev : [...prev, productId],
      );
      showToast(has ? 'Removed from wishlist' : 'Added to wishlist');
    },
    [wishlist, showToast],
  );

  const isWished = useCallback((productId: number) => wishlist.includes(productId), [wishlist]);

  const cartCount = useMemo(() => cart.reduce((sum, i) => sum + i.qty, 0), [cart]);

  const value = useMemo<ShopContextValue>(
    () => ({
      cart,
      wishlist,
      cartCount,
      panel,
      setPanel,
      addToCart,
      removeFromCart,
      changeQty,
      toggleWishlist,
      isWished,
      showToast,
      hydrated,
    }),
    [cart, wishlist, cartCount, panel, addToCart, removeFromCart, changeQty, toggleWishlist, isWished, showToast, hydrated],
  );

  return (
    <ShopContext.Provider value={value}>
      {children}
      {toast && <Toast message={toast.message} action={toast.action} onDismiss={dismissToast} />}
    </ShopContext.Provider>
  );
}

export function useShop(): ShopContextValue {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error('useShop must be used inside <ShopProvider>');
  return ctx;
}
