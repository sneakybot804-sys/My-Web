'use client';

import { useEffect, useState } from 'react';
import { type ApiProduct } from '@/data/apiProducts';

/**
 * Fetch multiple products by their IDs from the public products API.
 * Returns a map of product ID -> ApiProduct for quick lookup, and a loading state.
 */
export function useProductsByIds(ids: number[]): { productsMap: Map<number, ApiProduct>; isLoading: boolean } {
  const [productsMap, setProductsMap] = useState<Map<number, ApiProduct>>(new Map());
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (ids.length === 0) {
      setProductsMap(new Map());
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);

    async function fetchProducts() {
      try {
        // Fetch all products and filter by IDs
        const res = await fetch('/api/public/products?limit=200');
        if (!res.ok) throw new Error('Failed to fetch products');
        const data = await res.json();
        const allProducts: ApiProduct[] = data.products || [];

        const map = new Map<number, ApiProduct>();
        for (const id of ids) {
          const product = allProducts.find((p) => p.id === id);
          if (product) map.set(id, product);
        }

        if (!cancelled) setProductsMap(map);
      } catch (err) {
        console.error('Failed to fetch products by IDs:', err);
        if (!cancelled) setProductsMap(new Map());
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    fetchProducts();

    return () => {
      cancelled = true;
    };
  }, [ids.join(',')]); // Use joined string as dependency to avoid infinite loops

  return { productsMap, isLoading };
}

/**
 * Fetch a single product by ID from the public products API.
 */
export async function fetchProductById(id: number): Promise<ApiProduct | null> {
  try {
    const res = await fetch(`/api/public/products?limit=200`);
    if (!res.ok) throw new Error('Failed to fetch product');
    const data = await res.json();
    const products: ApiProduct[] = data.products || [];
    return products.find((p) => p.id === id) || null;
  } catch (err) {
    console.error(`Failed to fetch product ${id}:`, err);
    return null;
  }
}