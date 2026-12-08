import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import Providers from '@/components/Providers';
import StorefrontChrome from '@/components/StorefrontChrome';
import Footer from '@/components/Footer';
import HideOnCheckout from '@/components/HideOnCheckout';

export const metadata: Metadata = {
  title: 'VYRO | Premium Streetwear',
  description: 'VYRO: premium, modern, bold streetwear for men and women.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>
        <Providers>
          <StorefrontChrome>
            <main>{children}</main>
          </StorefrontChrome>
          <HideOnCheckout>
            <Footer />
          </HideOnCheckout>
        </Providers>
      </body>
    </html>
  );
}