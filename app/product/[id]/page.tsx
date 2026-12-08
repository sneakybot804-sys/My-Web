import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { notFound } from 'next/navigation';
import { headers } from 'next/headers';

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  return { title: 'Product not found | VYRO' };
}

export default async function LegacyProductPage({ params }: Params) {
  const { id } = await params;

  console.log('[LegacyProductPage] Received id:', id);

  // Only redirect numeric IDs that could be legacy product IDs
  if (/^\d+$/.test(id)) {
    // Use absolute URL with request headers for server-side fetch
    const headersList = await headers();
    const host = headersList.get('host') || 'localhost:3000';
    const protocol = host.startsWith('localhost') ? 'http' : 'https';
    const baseUrl = `${protocol}://${host}`;

    console.log('[LegacyProductPage] Fetching from:', `${baseUrl}/api/public/products?limit=200`);

    const res = await fetch(`${baseUrl}/api/public/products?limit=200`, {
      cache: 'no-store',
    });

    console.log('[LegacyProductPage] Response status:', res.status);

    if (res.ok) {
      const data = await res.json();
      console.log('[LegacyProductPage] API data:', JSON.stringify(data));
      const products = data.products || [];
      const product = products.find((p: { id: number; slug: string }) => p.id === Number(id));

      console.log('[LegacyProductPage] Found product:', product);

      if (product?.slug) {
        // Permanent redirect to the slug-based route
        // Note: redirect() throws an error to perform the redirect - do not catch it
        console.log('[LegacyProductPage] Redirecting to:', `/products/${product.slug}`);
        redirect(`/products/${product.slug}`);
      }
    }
    // If API fails or product not found, fall through to notFound
  }

  console.log('[LegacyProductPage] Calling notFound');
  notFound();
}