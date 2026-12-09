import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEMO_CATEGORIES,
  DEMO_CONFIG,
  DEMO_ITEMS,
  DEMO_PROMOS,
} from '../data/demoMenu';
import {
  CartLine,
  Category,
  CustomerPrefs,
  MenuItem,
  Order,
  OrderStatus,
  PaymentMethod,
  OrderType,
  Promo,
  RestaurantConfig,
  SortOption,
} from '../types';

const STORAGE_KEY = 'menuless_state_v1';
const PREFS_KEY = 'menuless_customer_prefs_v1';
const CHANNEL_NAME = 'menuless_live_sync';

interface SharedDatabaseState {
  config: RestaurantConfig;
  categories: Category[];
  items: MenuItem[];
  promos: Promo[];
  orders: Order[];
}

interface MenulyContextValue {
  config: RestaurantConfig;
  categories: Category[];
  items: MenuItem[];
  promos: Promo[];
  orders: Order[];
  cart: CartLine[];
  favorites: string[];
  prefs: CustomerPrefs;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  formatMoney: (amount: number) => string;
  formatAmount: (amount: number) => string;
  cartCount: number;
  cartSubtotal: number;
  getCartQty: (itemId: string) => number;
  addToCart: (item: MenuItem, qty?: number) => void;
  setCartQty: (itemId: string, qty: number) => void;
  clearCart: () => void;
  isFavorite: (itemId: string) => boolean;
  toggleFavorite: (itemId: string) => boolean;
  updatePrefs: (patch: Partial<CustomerPrefs>) => void;
  filterItems: (opts: {
    catId?: string;
    query?: string;
    sort?: SortOption;
    favOnly?: boolean;
    popularOnly?: boolean;
  }) => MenuItem[];
  placeOrder: (input: {
    type: OrderType;
    table: string;
    customer: string;
    phone: string;
    note: string;
    payment: PaymentMethod;
  }) => Order | null;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  upsertItem: (item: MenuItem) => void;
  deleteItem: (itemId: string) => void;
  upsertCategory: (cat: Category) => void;
  deleteCategory: (catId: string) => void;
  upsertPromo: (promo: Promo) => void;
  deletePromo: (promoId: string) => void;
  updateConfig: (patch: Partial<RestaurantConfig>) => void;
  resetDemoData: () => void;
}

const DEFAULT_DB: SharedDatabaseState = {
  config: DEMO_CONFIG,
  categories: DEMO_CATEGORIES,
  items: DEMO_ITEMS,
  promos: DEMO_PROMOS,
  orders: [],
};

const DEFAULT_PREFS: CustomerPrefs = {
  name: '',
  lastTable: '',
  lastPhone: '',
  lastType: 'dine_in',
  lastPay: 'cash',
};

function readInitialDb(): SharedDatabaseState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SharedDatabaseState>;
      return {
        config: { ...DEMO_CONFIG, ...(parsed.config || {}) },
        categories: Array.isArray(parsed.categories) && parsed.categories.length > 0 ? parsed.categories : DEMO_CATEGORIES,
        items: Array.isArray(parsed.items) && parsed.items.length > 0 ? parsed.items : DEMO_ITEMS,
        promos: Array.isArray(parsed.promos) ? parsed.promos : DEMO_PROMOS,
        orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      };
    }
  } catch {
    // ignore corrupted localStorage
  }
  return DEFAULT_DB;
}

function readInitialPrefs(): CustomerPrefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    const parsed = raw ? (JSON.parse(raw) as Partial<CustomerPrefs>) : {};
    const params = new URLSearchParams(window.location.search);
    const urlTable = params.get('table');
    return {
      ...DEFAULT_PREFS,
      ...parsed,
      lastTable: urlTable ? urlTable : parsed.lastTable || '',
      lastType: urlTable ? 'dine_in' : parsed.lastType || 'dine_in',
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

function readInitialJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function generateOrderCode(): string {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let out = '';
  for (let i = 0; i < 5; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

const MenulyContext = createContext<MenulyContextValue | null>(null);

export const MenulyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [db, setDb] = useState<SharedDatabaseState>(readInitialDb);
  const [cart, setCart] = useState<CartLine[]>(() => readInitialJson('menuless_cart_v1', []));
  const [favorites, setFavorites] = useState<string[]>(() =>
    readInitialJson('menuless_favs_v1', ['classic-smash', 'teriyaki-bowl', 'lava-cake'])
  );
  const [prefs, setPrefs] = useState<CustomerPrefs>(readInitialPrefs);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);
  const channelRef = useRef<BroadcastChannel | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2400);
  };

  const commitDb = (updater: (prev: SharedDatabaseState) => SharedDatabaseState) => {
    setDb((prev) => {
      const next = updater(prev);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota
      }
      channelRef.current?.postMessage({ type: 'DB_UPDATE', payload: next });
      return next;
    });
  };

  useEffect(() => {
    try {
      const ch = new BroadcastChannel(CHANNEL_NAME);
      channelRef.current = ch;
      ch.onmessage = (ev) => {
        if (ev.data?.type === 'DB_UPDATE' && ev.data?.payload) {
          setDb(ev.data.payload);
        }
      };
      return () => ch.close();
    } catch {
      return undefined;
    }
  }, []);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          setDb(JSON.parse(e.newValue));
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('menuless_cart_v1', JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('menuless_favs_v1', JSON.stringify(favorites));
    } catch {
      // ignore
    }
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch {
      // ignore
    }
  }, [prefs]);

  const sortedCategories = useMemo(
    () => [...db.categories].sort((a, b) => a.order - b.order),
    [db.categories]
  );

  const sortedItems = useMemo(
    () => [...db.items].sort((a, b) => a.order - b.order),
    [db.items]
  );

  const sortedPromos = useMemo(() => {
    const itemIds = new Set(db.items.map((i) => i.id));
    return [...db.promos]
      .filter((p) => !p.itemId || itemIds.has(p.itemId))
      .sort((a, b) => a.order - b.order);
  }, [db.promos, db.items]);

  // Sync cart prices/availability against live menu
  useEffect(() => {
    setCart((prev) => {
      let changed = false;
      const itemMap = new Map(db.items.map((i) => [i.id, i]));
      const next = prev
        .map((line) => {
          const live = itemMap.get(line.id);
          if (!live || !live.available) {
            changed = true;
            return null;
          }
          if (live.price !== line.price || live.name !== line.name || live.image !== line.image) {
            changed = true;
            return {
              ...line,
              name: live.name,
              price: live.price,
              image: live.image,
              category: live.category,
            };
          }
          return line;
        })
        .filter((x): x is CartLine => x !== null);
      return changed ? next : prev;
    });
  }, [db.items]);

  const formatAmount = (amount: number) => amount.toFixed(2);
  const formatMoney = (amount: number) => `${db.config.currency}${amount.toFixed(2)}`;

  const cartCount = useMemo(
    () => cart.reduce((acc, l) => acc + l.qty, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((acc, l) => acc + l.price * l.qty, 0),
    [cart]
  );

  const getCartQty = (itemId: string) =>
    cart.find((l) => l.id === itemId)?.qty ?? 0;

  const addToCart = (item: MenuItem, qty = 1) => {
    if (!item.available) {
      showToast(`${item.name} is sold out`);
      return;
    }
    if (!db.config.orderingOpen) {
      showToast(db.config.closedMessage || 'Ordering is closed right now');
      return;
    }
    setCart((prev) => {
      const existing = prev.find((l) => l.id === item.id);
      if (existing) {
        return prev.map((l) =>
          l.id === item.id ? { ...l, qty: Math.min(99, l.qty + qty) } : l
        );
      }
      return [
        ...prev,
        {
          id: item.id,
          name: item.name,
          price: item.price,
          image: item.image,
          category: item.category,
          qty: Math.min(99, qty),
        },
      ];
    });
  };

  const setCartQty = (itemId: string, qty: number) => {
    setCart((prev) => {
      if (qty <= 0) return prev.filter((l) => l.id !== itemId);
      return prev.map((l) =>
        l.id === itemId ? { ...l, qty: Math.min(99, qty) } : l
      );
    });
  };

  const clearCart = () => setCart([]);

  const isFavorite = (itemId: string) => favorites.includes(itemId);

  const toggleFavorite = (itemId: string): boolean => {
    let added = false;
    setFavorites((prev) => {
      if (prev.includes(itemId)) {
        added = false;
        return prev.filter((id) => id !== itemId);
      }
      added = true;
      return [...prev, itemId];
    });
    const willBeFav = !favorites.includes(itemId);
    showToast(willBeFav ? 'Added to favourites' : 'Removed from favourites');
    return willBeFav;
  };

  const updatePrefs = (patch: Partial<CustomerPrefs>) => {
    setPrefs((prev) => ({ ...prev, ...patch }));
  };

  const filterItems = ({
    catId = '',
    query = '',
    sort = 0,
    favOnly = false,
    popularOnly = false,
  }: {
    catId?: string;
    query?: string;
    sort?: SortOption;
    favOnly?: boolean;
    popularOnly?: boolean;
  }): MenuItem[] => {
    const terms = query
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);
    const catNameById = new Map(sortedCategories.map((c) => [c.id, c.name]));
    const anyPopular = sortedItems.some((i) => i.popular);

    const list = sortedItems.filter((item) => {
      if (catId && item.category !== catId) return false;
      if (favOnly && !favorites.includes(item.id)) return false;
      if (popularOnly && anyPopular && !item.popular) return false;
      if (terms.length > 0) {
        const hay = `${item.name} ${item.description} ${catNameById.get(item.category) || ''}`.toLowerCase();
        if (!terms.every((t) => hay.includes(t))) return false;
      }
      return true;
    });

    if (sort === 1) return [...list].sort((a, b) => a.price - b.price);
    if (sort === 2) return [...list].sort((a, b) => b.price - a.price);
    if (sort === 3) return [...list].sort((a, b) => b.rating - a.rating);
    if (sort === 4) return [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  };

  const placeOrder = ({
    type,
    table,
    customer,
    phone,
    note,
    payment,
  }: {
    type: OrderType;
    table: string;
    customer: string;
    phone: string;
    note: string;
    payment: PaymentMethod;
  }): Order | null => {
    if (cart.length === 0) return null;
    const subtotal = cartSubtotal;
    const serviceFee = Number(((subtotal * db.config.serviceFeePercent) / 100).toFixed(2));
    const total = Number((subtotal + serviceFee).toFixed(2));
    const order: Order = {
      id: `ord_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      code: generateOrderCode(),
      status: 'new',
      createdAt: Date.now(),
      type,
      table: type === 'dine_in' ? table : undefined,
      customer: customer || 'Guest',
      phone,
      note,
      payment,
      currency: db.config.currency,
      items: cart.map((l) => ({
        id: l.id,
        name: l.name,
        price: l.price,
        qty: l.qty,
        total: Number((l.price * l.qty).toFixed(2)),
      })),
      itemCount: cartCount,
      subtotal: Number(subtotal.toFixed(2)),
      serviceFee,
      total,
    };

    commitDb((prev) => ({
      ...prev,
      orders: [order, ...prev.orders],
    }));

    updatePrefs({
      name: customer,
      lastTable: table,
      lastPhone: phone,
      lastType: type,
      lastPay: payment,
    });
    clearCart();
    return order;
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    commitDb((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === orderId ? { ...o, status } : o)),
    }));
  };

  const upsertItem = (item: MenuItem) => {
    commitDb((prev) => {
      const exists = prev.items.some((i) => i.id === item.id);
      return {
        ...prev,
        items: exists
          ? prev.items.map((i) => (i.id === item.id ? item : i))
          : [...prev.items, item],
      };
    });
  };

  const deleteItem = (itemId: string) => {
    commitDb((prev) => ({
      ...prev,
      items: prev.items.filter((i) => i.id !== itemId),
    }));
  };

  const upsertCategory = (cat: Category) => {
    commitDb((prev) => {
      const exists = prev.categories.some((c) => c.id === cat.id);
      return {
        ...prev,
        categories: exists
          ? prev.categories.map((c) => (c.id === cat.id ? cat : c))
          : [...prev.categories, cat],
      };
    });
  };

  const deleteCategory = (catId: string) => {
    commitDb((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.id !== catId),
    }));
  };

  const upsertPromo = (promo: Promo) => {
    commitDb((prev) => {
      const exists = prev.promos.some((p) => p.id === promo.id);
      return {
        ...prev,
        promos: exists
          ? prev.promos.map((p) => (p.id === promo.id ? promo : p))
          : [...prev.promos, promo],
      };
    });
  };

  const deletePromo = (promoId: string) => {
    commitDb((prev) => ({
      ...prev,
      promos: prev.promos.filter((p) => p.id !== promoId),
    }));
  };

  const updateConfig = (patch: Partial<RestaurantConfig>) => {
    commitDb((prev) => ({
      ...prev,
      config: { ...prev.config, ...patch },
    }));
  };

  const resetDemoData = () => {
    commitDb(() => DEFAULT_DB);
    showToast('Menu reset to default demo items');
  };

  return (
    <MenulyContext.Provider
      value={{
        config: db.config,
        categories: sortedCategories,
        items: sortedItems,
        promos: sortedPromos,
        orders: db.orders,
        cart,
        favorites,
        prefs,
        toastMessage,
        showToast,
        formatMoney,
        formatAmount,
        cartCount,
        cartSubtotal,
        getCartQty,
        addToCart,
        setCartQty,
        clearCart,
        isFavorite,
        toggleFavorite,
        updatePrefs,
        filterItems,
        placeOrder,
        updateOrderStatus,
        upsertItem,
        deleteItem,
        upsertCategory,
        deleteCategory,
        upsertPromo,
        deletePromo,
        updateConfig,
        resetDemoData,
      }}
    >
      {children}
    </MenulyContext.Provider>
  );
};

export function useMenuly(): MenulyContextValue {
  const ctx = useContext(MenulyContext);
  if (!ctx) throw new Error('useMenuly must be used inside MenulyProvider');
  return ctx;
}
