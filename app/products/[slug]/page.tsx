import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProductView from '@/components/product/ProductView';
import { CatalogProvider } from '@/context/CatalogContext';

type Params = { params: Promise<{ slug: string }> };

async function fetchProducts(limit = 100) {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
    const res = await fetch(`${baseUrl}/api/public/products?limit=${limit}`, {
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!res.ok) return { products: [], product: null };

    const data = await res.json();
    return { products: data.products || [], product: null };
  } catch {
    return { products: [], product: null };
  }
}

async function fetchProductBySlug(slug: string, allProducts: any[]) {
  return allProducts.find((p: any) => p.slug === slug) || null;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const { products } = await fetchProducts();
  const product = await fetchProductBySlug(slug, products);
  return {
    title: product ? `${product.name} | VYRO` : 'Product not found | VYRO',
    description: product ? product.name : 'Product not found',
  };
}

export default async function ProductPage({ params }: Params) {
  const { slug } = await params;
  const { products: allProducts } = await fetchProducts();
  const product = await fetchProductBySlug(slug, allProducts);

  if (!product) notFound();

  return (
    <CatalogProvider>
      <ProductView key={product.id} product={product} allProducts={allProducts} />
    </CatalogProvider>
  );
}