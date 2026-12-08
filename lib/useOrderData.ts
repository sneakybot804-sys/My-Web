'use client';

import { useEffect, useState } from 'react';
import { listOrders, type DemoOrder } from '@/lib/orders';

export function useOrderData() {
  const [orders, setOrders] = useState<DemoOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const all = listOrders();
      setOrders(all);
      setLoading(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load orders');
      setLoading(false);
    }
  }, []);

  return { orders, loading, error };
}
