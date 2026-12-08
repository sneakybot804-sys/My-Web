'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import AnnouncementBar from '@/components/AnnouncementBar';
import Header from '@/components/Header';
import type { ReactNode } from 'react';

/**
 * StorefrontChrome renders the storefront announcement bar and header
 * for all routes EXCEPT /admin routes, where it should not render to separate admin UI.
 * Always renders children so route page content is preserved.
 */
export default function StorefrontChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith('/admin');
  const [mounted, setMounted] = useState(false);

  // Mount after initial render to avoid SSR issues
  useEffect(() => {
    setMounted(true);
  }, []);

  if (isAdmin) return children;

  return (
    <div className="storefront-chrome">
      <AnnouncementBar />
      <Header />
      {children}
    </div>
  );
}