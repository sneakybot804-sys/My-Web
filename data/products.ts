// Re-export shared constants from canonical locations (for backward compatibility)
import {
  CATEGORIES,
  type Category,
  GENDERS,
  type Gender,
  SIZES,
  type ColorOption,
  COLORS,
  MAX_PRICE,
  DISCOUNT_TIERS,
  type Badge,
} from './constants';

export {
  CATEGORIES,
  type Category,
  GENDERS,
  type Gender,
  SIZES,
  type ColorOption,
  COLORS,
  MAX_PRICE,
  DISCOUNT_TIERS,
  type Badge,
};

export { colorHex, formatPrice } from '@/lib/format';

export interface Product {
  id: number;
  name: string;
  slug?: string; // optional for legacy compatibility
  price: number;
  originalPrice: number;
  discount: number;
  rating: number;
  reviews: number;
  category: Category;
  gender: Gender;
  sizes: string[];
  colors: string[];
  badge?: Badge;
  image: string;
  inStock: boolean;
  oversized: boolean;
  bestseller: boolean;
  addedDaysAgo: number;
}

/**
 * @deprecated PRODUCTS array is now empty. Use database/API for product data.
 * This array is kept for type compatibility only.
 */
export const PRODUCTS: Product[] = [];

export const getProduct = (id: number): Product | undefined =>
  PRODUCTS.find((p) => p.id === id);
