'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Heart, ShoppingBag, Star } from 'lucide-react';
import SmartImage from '@/components/SmartImage';
import { useCatalog } from '@/context/CatalogContext';
import { useShop } from '@/context/ShopContext';
import { formatPrice } from '@/lib/format';
import { type ApiProduct } from '@/data/apiProducts';

interface WishlistRecommendationsProps {
  onAdd: (product: ApiProduct) => void;
  /** Extra product ids to leave out (for example the products of the current order). */
  exclude?: number[];
}

export default function WishlistRecommendations({ onAdd, exclude = [] }: WishlistRecommendationsProps) {
  const { wishlist, toggleWishlist, isWished } = useShop();
  const { selectQuick } = useCatalog();
  const [items, setItems] = useState<ApiProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchRecommendations() {
      try {
        const res = await fetch(`/api/public/products?limit=20&sort=bestselling`);
        if (!res.ok) throw new Error('Failed to fetch recommendations');
        const data = await res.json();
        const filtered = (data.products || [])
          .filter((p: ApiProduct) => !wishlist.includes(p.id) && !exclude.includes(p.id) && p.inStock)
          .slice(0, 6);
        setItems(filtered);
      } catch (err) {
        console.error('Failed to load wishlist recommendations:', err);
        setItems([]);
      } finally {
        setIsLoading(false);
      }
    }
    fetchRecommendations();
  }, [wishlist, exclude]);

  if (isLoading) {
    return (
      <section className='wl-recs' aria-labelledby='wl-recs-title'>
        <div className='wl-section-head'>
          <h2 id='wl-recs-title'>YOU MAY ALSO LIKE</h2>
        </div>
        <div className='wl-rec-grid'>
          {[1, 2, 3].map((i) => (
            <div key={i} className='wl-rec skeleton' />
          ))}
        </div>
      </section>
    );
  }

  if (items.length === 0) return null;

  return (
    <section className='wl-recs' aria-labelledby='wl-recs-title'>
      <div className='wl-section-head'>
        <h2 id='wl-recs-title'>YOU MAY ALSO LIKE</h2>
        <Link href='/#collection' className='wl-link' onClick={() => selectQuick('ALL')}>
          View All <ArrowRight size={14} aria-hidden />
        </Link>
      </div>

      <div className='wl-rec-grid'>
        {items.map((p) => {
          const wished = isWished(p.id);
          return (
            <article className='wl-rec' key={p.id}>
              <div className='wl-rec-media'>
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
              <div className='wl-rec-body'>
                <Link href={`/products/${p.slug}`} className='card-title'>{p.name}</Link>
                <div className='wl-rec-row'>
                  <strong>{formatPrice(p.price)}</strong>
                  <button type='button' className='wl-rec-add' aria-label={`Add ${p.name} to bag`} onClick={() => onAdd(p)}>
                    <ShoppingBag size={16} aria-hidden />
                  </button>
                </div>
                <div className='rating'>
                  <Star size={12} fill='currentColor' aria-hidden />
                  <span>{p.rating}</span>
                  <span className='muted'>({p.reviews})</span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}