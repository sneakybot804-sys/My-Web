'use client';

import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { useCatalog, type QuickKey } from '@/context/CatalogContext';
import { type ApiProduct } from '@/data/apiProducts';

export default function Breadcrumb({ product }: { product: ApiProduct }) {
  const { selectQuick } = useCatalog();
  const genderKey: QuickKey =
    product.gender === 'Men' ? 'MEN' : product.gender === 'Women' ? 'WOMEN' : 'ALL';
  const genderLabel = product.gender === 'Unisex' ? 'Shop' : product.gender;
  const categoryKey = product.category.toUpperCase() as QuickKey;

  return (
    <nav className='bc' aria-label='Breadcrumb'>
      <ol>
        <li>
          <Link href='/'>Home</Link>
        </li>
        <li>
          <ChevronRight size={12} aria-hidden />
          <Link href='/#collection' onClick={() => selectQuick(genderKey)}>
            {genderLabel}
          </Link>
        </li>
        <li>
          <ChevronRight size={12} aria-hidden />
          <Link href='/#collection' onClick={() => selectQuick(categoryKey)}>
            {product.category}
          </Link>
        </li>
        <li>
          <ChevronRight size={12} aria-hidden />
          <span aria-current='page'>{product.name}</span>
        </li>
      </ol>
    </nav>
  );
}
