'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';

/** Hides the storefront chrome (announcement bar, header, footer) on the minimal checkout page AND admin routes. */
export default function HideOnCheckout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname.startsWith('/checkout') || pathname.startsWith('/admin')) return null;
  return <>{children}</>;
}
