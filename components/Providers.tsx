'use client';

import type { ReactNode } from 'react';
import { ShopProvider } from '@/context/ShopContext';
import { CatalogProvider } from '@/context/CatalogContext';

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <ShopProvider>
      <CatalogProvider>{children}</CatalogProvider>
    </ShopProvider>
  );
}
