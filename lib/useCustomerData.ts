'use client';

import { useEffect, useState } from 'react';

export function useCustomerData() {
  const [customers, setCustomers] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      // Customers are derived from orders since there's no separate customer backend
      setCustomers([]);
      setLoading(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load customers');
      setLoading(false);
    }
  }, []);

  return { customers, loading, error };
}
