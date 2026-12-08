'use client';

import { useEffect, useState, useCallback } from 'react';
import { Product, CATEGORIES, GENDERS, Badge, formatPrice } from '@/data/products';

// Add revalidation config header to prevent caching
const REVALIDATE_SECONDS = 0;

interface DBProduct {
  id: number;
  name: string;
  slug: string;
  description: string;
  category: string;
  gender: string;
  price: number; // in paise
  originalPrice: number; // in paise
  discount: number;
  badge: string | null;
  isActive: boolean;
  isArchived: boolean;
  images: Array<{ id: number; url: string; alt: string | null; isPrimary: boolean; sortOrder: number }>;
  variants: Array<{ id: number; size: string; color: string; stock: number; price: number | null; isActive: boolean }>;
  _count: { variants: number };
  createdAt: string;
  updatedAt: string;
}

interface UseProductDataResult {
  products: Product[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

// Map database product to UI Product format
function mapDBProductToUI(db: DBProduct): Product {
  const primaryImage = db.images.find(img => img.isPrimary) || db.images[0];
  const activeVariants = db.variants.filter(v => v.isActive);
  const totalStock = activeVariants.reduce((sum, v) => sum + v.stock, 0);
  const sizes = [...new Set(activeVariants.map(v => v.size))].sort();
  const colors = [...new Set(activeVariants.map(v => v.color))].sort();

  // Calculate addedDaysAgo from createdAt
  const createdAt = new Date(db.createdAt);
  const now = new Date();
  const addedDaysAgo = Math.floor((now.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24));

  // Determine if bestseller (based on badge or active status with stock)
  const bestseller = db.badge === 'BESTSELLER' || (db.isActive && totalStock > 50);

  // Determine oversized (for demo products, check name)
  const oversized = db.name.toLowerCase().includes('oversized');

  return {
    id: db.id,
    name: db.name,
    price: Math.round(db.price / 100), // convert paise to rupees
    originalPrice: Math.round(db.originalPrice / 100),
    discount: db.discount,
    rating: 4.5, // default rating for DB products
    reviews: Math.floor(Math.random() * 100) + 10, // placeholder
    category: db.category as (typeof CATEGORIES)[number],
    gender: db.gender as (typeof GENDERS)[number],
    sizes,
    colors,
    badge: db.badge as Badge | undefined,
    image: primaryImage?.url || '/placeholder-product.jpg',
    inStock: totalStock > 0,
    oversized,
    bestseller,
    addedDaysAgo,
  };
}

export function useProductData(): UseProductDataResult {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch from API with all products (no pagination for admin list)
      const response = await fetch('/api/admin/products?limit=1000', {
        credentials: 'same-origin',
        cache: 'no-store',
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to fetch products');
      }

      const data = await response.json();

      // Map DB products to UI format
      const mappedProducts = data.products.map(mapDBProductToUI);
      setProducts(mappedProducts);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setError(message);
      // No fallback to static data - show error state instead
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadProducts = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch from API with all products (no pagination for admin list)
        const response = await fetch('/api/admin/products?limit=1000', {
          credentials: 'same-origin',
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          throw new Error(errData.error || 'Failed to fetch products');
        }

        const data = await response.json();

        if (!cancelled) {
          // Map DB products to UI format
          const mappedProducts = data.products.map(mapDBProductToUI);
          setProducts(mappedProducts);
        }
      } catch (err) {
        if (!cancelled) {
          const message = err instanceof Error ? err.message : 'Unknown error';
          setError(message);
          // No fallback to static data - show error state instead
          setProducts([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  return { products, loading, error, refetch: fetchProducts };
}