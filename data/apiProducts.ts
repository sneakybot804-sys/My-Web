/**
 * API Product type for database-backed products.
 * Used by storefront components that consume /api/public/products.
 * This is separate from the legacy data/products.ts types.
 */
export type Category =
  | 'T-Shirts'
  | 'Shirts'
  | 'Hoodies'
  | 'Jackets'
  | 'Bottomwear'
  | 'Co-ords'
  | 'Dresses'
  | 'Accessories';

export type Gender = 'Men' | 'Women' | 'Unisex';

export type Badge = 'NEW' | 'BESTSELLER' | 'SALE';

export interface ApiProduct {
  id: number;
  name: string;
  slug: string;
  price: number;          // in rupees
  originalPrice: number;  // in rupees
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

export interface ApiProductsResponse {
  products: ApiProduct[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}