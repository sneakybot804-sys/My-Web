'use client';

import { useCallback } from 'react';
import { usePathname, useRouter } from 'next/navigation';

/** Scrolls to the product listing on the home page, or navigates there from other routes. */
export function useGoToCollection(): () => void {
  const pathname = usePathname();
  const router = useRouter();
  return useCallback(() => {
    if (pathname === '/') {
      document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      router.push('/#collection');
    }
  }, [pathname, router]);
}
