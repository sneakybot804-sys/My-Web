'use client';

import Link from 'next/link';
import { Heart } from 'lucide-react';
import { useCatalog } from '@/context/CatalogContext';

export default function EmptyWishlist() {
  const { selectQuick } = useCatalog();

  return (
    <section className='wl-empty' aria-labelledby='wl-empty-title'>
      <Heart size={72} strokeWidth={1.25} aria-hidden />
      <h2 id='wl-empty-title'>YOUR WISHLIST IS EMPTY</h2>
      <p className='muted'>Save the styles you love and find them here whenever you&apos;re ready.</p>
      <div className='wl-empty-actions'>
        <Link href='/#collection' className='btn btn-dark' onClick={() => selectQuick('ALL')}>EXPLORE COLLECTION</Link>
        <Link href='/#collection' className='btn btn-outline' onClick={() => selectQuick('NEW ARRIVALS')}>SHOP NEW ARRIVALS</Link>
      </div>
    </section>
  );
}
