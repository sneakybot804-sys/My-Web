'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  MAX_PRICE,
  type Category,
  type Gender,
} from '@/data/constants';
import { type ApiProduct } from '@/data/apiProducts';

export type QuickKey =
  | 'ALL'
  | 'MEN'
  | 'WOMEN'
  | 'OVERSIZED'
  | 'NEW ARRIVALS'
  | 'BEST SELLERS'
  | 'SALE'
  | 'T-SHIRTS'
  | 'SHIRTS'
  | 'HOODIES'
  | 'BOTTOMWEAR'
  | 'JACKETS'
  | 'CO-ORDS'
  | 'DRESSES'
  | 'ACCESSORIES';

export type SortKey = 'recommended' | 'newest' | 'price-asc' | 'price-desc' | 'rating' | 'bestselling';
export type Availability = 'in' | 'out';

export interface Filters {
  categories: Category[];
  genders: Gender[];
  sizes: string[];
  colors: string[];
  priceMin: number;
  priceMax: number;
  minDiscount: number;
  availability: Availability[];
}

export const PAGE_SIZE = 12;

const DEFAULT_FILTERS: Filters = {
  categories: [],
  genders: [],
  sizes: [],
  colors: [],
  priceMin: 0,
  priceMax: MAX_PRICE,
  minDiscount: 0,
  availability: [],
};

function matchesQuick(p: ApiProduct, quick: QuickKey): boolean {
  switch (quick) {
    case 'ALL':
      return true;
    case 'MEN':
      return p.gender === 'Men' || p.gender === 'Unisex';
    case 'WOMEN':
      return p.gender === 'Women' || p.gender === 'Unisex';
    case 'OVERSIZED':
      return p.oversized;
    case 'NEW ARRIVALS':
      return p.addedDaysAgo <= 30;
    case 'BEST SELLERS':
      return p.bestseller;
    case 'SALE':
      return p.badge === 'SALE' || p.discount >= 30;
    default:
      return p.category.toUpperCase() === quick;
  }
}

const toggleIn = <T,>(list: T[], value: T): T[] =>
  list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

interface CatalogContextValue {
  quick: QuickKey;
  search: string;
  sort: SortKey;
  page: number;
  filters: Filters;
  filtered: ApiProduct[];
  pageItems: ApiProduct[];
  totalPages: number;
  activeCount: number;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  selectQuick: (key: QuickKey) => void;
  setSearch: (value: string) => void;
  setSort: (value: SortKey) => void;
  setPage: (value: number) => void;
  toggleCategory: (v: Category) => void;
  toggleGender: (v: Gender) => void;
  toggleSize: (v: string) => void;
  toggleColor: (v: string) => void;
  toggleAvailability: (v: Availability) => void;
  setPriceMin: (v: number) => void;
  setPriceMax: (v: number) => void;
  setMinDiscount: (v: number) => void;
  clearAll: () => void;
  isLoading: boolean;
  error: string | null;
}

const CatalogContext = createContext<CatalogContextValue | null>(null);

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [quick, setQuick] = useState<QuickKey>('ALL');
  const [search, setSearchState] = useState('');
  const [sort, setSortState] = useState<SortKey>('recommended');
  const [page, setPageState] = useState(1);
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [products, setProducts] = useState<ApiProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch products from API
  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      params.set('page', '1');
      params.set('limit', '100'); // Fetch all for client-side filtering
      // Force fresh data - disable caching
      params.set('next', Date.now().toString()); // Add timestamp to force fresh fetch
      if (search) params.set('search', search);
      if (filters.categories.length > 0) params.set('category', filters.categories[0]);
      if (filters.genders.length > 0) params.set('gender', filters.genders[0]);
      params.set('sort', sort);
      params.set('minPrice', filters.priceMin.toString());
      params.set('maxPrice', filters.priceMax.toString());
      params.set('minDiscount', filters.minDiscount.toString());
      if (filters.availability.length === 1) params.set('availability', filters.availability[0]);
      if (filters.colors.length > 0) params.set('colors', filters.colors.join(','));
      if (filters.sizes.length > 0) params.set('sizes', filters.sizes.join(','));

      const baseUrl = typeof window !== 'undefined' ? window.location.origin : (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000');
      const res = await fetch(`${baseUrl}/api/public/products?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to fetch products');
      const data = await res.json();
      setProducts(data.products || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load products');
      setProducts([]);
    } finally {
      setIsLoading(false);
    }
  }, [search, filters, sort]);

  // Fetch on initial load and when search/filters/sort change
  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const patch = useCallback((p: Partial<Filters>) => {
    setFilters((prev) => ({ ...prev, ...p }));
    setPageState(1);
  }, []);

  const selectQuick = useCallback((key: QuickKey) => {
    setQuick(key);
    setFilters((prev) => ({ ...prev, categories: [], genders: [] }));
    setPageState(1);
  }, []);

  const setSearch = useCallback((value: string) => {
    setSearchState(value);
    setPageState(1);
  }, []);

  const setSort = useCallback((value: SortKey) => {
    setSortState(value);
    setPageState(1);
  }, []);

  const clearAll = useCallback(() => {
    setQuick('ALL');
    setSearchState('');
    setFilters(DEFAULT_FILTERS);
    setPageState(1);
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (!matchesQuick(p, quick)) return false;
      if (q && !`${p.name} ${p.category} ${p.gender}`.toLowerCase().includes(q)) return false;
      if (filters.categories.length && !filters.categories.includes(p.category)) return false;
      if (filters.genders.length && !filters.genders.includes(p.gender)) return false;
      if (filters.sizes.length && !p.sizes.some((s) => filters.sizes.includes(s))) return false;
      if (filters.colors.length && !p.colors.some((c) => filters.colors.includes(c))) return false;
      if (p.price < filters.priceMin || p.price > filters.priceMax) return false;
      if (p.discount < filters.minDiscount) return false;
      if (filters.availability.length === 1) {
        const wantIn = filters.availability[0] === 'in';
        if (p.inStock !== wantIn) return false;
      }
      return true;
    });
    const sorted = [...list];
    switch (sort) {
      case 'newest':
        sorted.sort((a, b) => a.addedDaysAgo - b.addedDaysAgo);
        break;
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        sorted.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
        break;
      case 'bestselling':
        sorted.sort((a, b) => (b.bestseller === a.bestseller ? 0 : b.bestseller ? 1 : -1) || b.reviews - a.reviews);
        break;
      default:
        break;
    }
    return sorted;
  }, [products, quick, search, filters, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = useMemo(
    () => filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filtered, safePage],
  );

  const activeCount =
    filters.categories.length +
    filters.genders.length +
    filters.sizes.length +
    filters.colors.length +
    filters.availability.length +
    (filters.priceMin > 0 || filters.priceMax < MAX_PRICE ? 1 : 0) +
    (filters.minDiscount > 0 ? 1 : 0) +
    (quick !== 'ALL' ? 1 : 0) +
    (search.trim() ? 1 : 0);

  const value: CatalogContextValue = {
    quick,
    search,
    sort,
    page: safePage,
    filters,
    filtered,
    pageItems,
    totalPages,
    activeCount,
    drawerOpen,
    setDrawerOpen,
    selectQuick,
    setSearch,
    setSort,
    setPage: setPageState,
    toggleCategory: (v) => patch({ categories: toggleIn(filters.categories, v) }),
    toggleGender: (v) => patch({ genders: toggleIn(filters.genders, v) }),
    toggleSize: (v) => patch({ sizes: toggleIn(filters.sizes, v) }),
    toggleColor: (v) => patch({ colors: toggleIn(filters.colors, v) }),
    toggleAvailability: (v) => patch({ availability: toggleIn(filters.availability, v) }),
    setPriceMin: (v) => patch({ priceMin: Math.min(v, filters.priceMax) }),
    setPriceMax: (v) => patch({ priceMax: Math.max(v, filters.priceMin) }),
    setMinDiscount: (v) => patch({ minDiscount: filters.minDiscount === v ? 0 : v }),
    clearAll,
    isLoading,
    error,
  };

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): CatalogContextValue {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error('useCatalog must be used inside <CatalogProvider>');
  return ctx;
}