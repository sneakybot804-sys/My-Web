'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { ArrowRight, Heart } from 'lucide-react';
import SmartImage from '@/components/SmartImage';
import { useCatalog } from '@/context/CatalogContext';
import { useShop } from '@/context/ShopContext';
import { colorHex, formatPrice } from '@/lib/format';
import { type ApiProduct } from '@/data/apiProducts';

interface RecommendationGridProps {
  product: ApiProduct;
  allProducts: ApiProduct[];
}

export default function RecommendationGrid({ product, allProducts }: RecommendationGridProps) {
  const { selectQuick } = useCatalog();
  const { toggleWishlist, isWished } = useShop();

  const relatedProducts = useMemo(() => {
    // In production, related products should come from database relations
    // For now, return other products from the same category/gender
    return allProducts
      .filter((p) => p.id !== product.id && p.category === product.category && p.gender === product.gender)
      .slice(0, 4);
  }, [product, allProducts]);

  if (relatedProducts.length === 0) return null;

  return (
    <section className='recs' aria-labelledby='recs-title'>
      <div className='section-head'>
        <h2 id='recs-title'>You May Also Like</h2>
        <Link href='/#collection' className='text-link' onClick={() => selectQuick('ALL')}>
          View All <ArrowRight size={14} aria-hidden />
        </Link>
      </div>

      <div className='rec-row'>
        {relatedProducts.map((p) => {
          const wished = isWished(p.id);
          return (
            <article className='rec-card' key={p.id}>
              <div className='rec-media'>
                <Link href={`/products/${p.slug}`} className='card-img-link' aria-label={`View ${p.name}`}>
                  <SmartImage src={p.image} alt={p.name} label={p.name} />
                </Link>
                <button
                  type='button'
                  className={`wish${wished ? ' is-on' : ''}`}
                  aria-pressed={wished}
                  aria-label={wished ? `Remove ${p.name} from wishlist` : `Add ${p.name} to wishlist`}
                  onClick={() => toggleWishlist(p.id)}
                >
                  <Heart size={16} fill={wished ? 'currentColor' : 'none'} />
                </button>
              </div>
              <div className='rec-body'>
                <Link href={`/products/${p.slug}`} className='card-title'>{p.name}</Link>
                <div className='price-row'>
                  <strong>{formatPrice(p.price)}</strong>
                  {formatPrice(p.originalPrice)}
                  <span className='off'>{p.discount}% OFF</span>
                </div>
                <div className='card-swatches' aria-label={`Colors: ${p.colors.join(', ')}`}>
                  {p.colors.slice(0, 3).map((c) => (
                    <span key={c} className='dot-swatch' style={{ background: colorHex(c) }} title={c} />
                  ))}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}