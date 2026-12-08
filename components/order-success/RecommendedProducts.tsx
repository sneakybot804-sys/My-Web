'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AlertCircle, ArrowRight, ShoppingBag, Star } from 'lucide-react';
import SmartImage from '@/components/SmartImage';
import { useCatalog } from '@/context/CatalogContext';
import { useShop } from '@/context/ShopContext';
import { colorHex, formatPrice } from '@/lib/format';
import { type ApiProduct } from '@/data/apiProducts';

function RecCard({ product }: { product: ApiProduct }) {
  const { addToCart } = useShop();
  const [open, setOpen] = useState(false);
  const [size, setSize] = useState<string | null>(product.sizes.length === 1 ? product.sizes[0] : null);
  const [color, setColor] = useState(product.colors[0]);
  const [error, setError] = useState(false);

  // A bag line needs a valid size and colour, so the bag button opens a small picker first.
  const add = () => {
    // Only require a size for products that have sizes.
    if (!size && product.sizes.length > 0) {
      setError(true);
      return;
    }
    addToCart(product.id, color, { size: size ?? undefined });
    setOpen(false);
    setError(false);
  };

  return (
    <article className='os-rec'>
      <div className='os-rec-media'>
        <Link href={`/products/${product.slug}`} className='card-img-link' aria-label={`View ${product.name}`}>
          <SmartImage src={product.image} alt={product.name} label={product.name} />
        </Link>
      </div>
      <div className='os-rec-body'>
        <Link href={`/products/${product.slug}`} className='card-title'>{product.name}</Link>
        <div className='os-rec-row'>
          <strong>{formatPrice(product.price)}</strong>
          <button
            type='button'
            className='os-rec-add'
            aria-label={`Choose options and add ${product.name} to bag`}
            aria-expanded={open}
            disabled={!product.inStock}
            onClick={() => setOpen((v) => !v)}
          >
            <ShoppingBag size={16} aria-hidden />
          </button>
        </div>
        <div className='rating'>
          <Star size={12} fill='currentColor' aria-hidden />
          <span>{product.rating}</span>
          <span className='muted'>({product.reviews})</span>
        </div>

        {open && (
          <div className='os-picker'>
            <div className='pdp-swatches' role='radiogroup' aria-label='Color'>
              {product.colors.map((c) => (
                <button
                  key={c}
                  type='button'
                  role='radio'
                  aria-checked={c === color}
                  aria-label={c}
                  title={c}
                  className={`dot-swatch${c === color ? ' is-selected' : ''}`}
                  style={{ background: colorHex(c) }}
                  onClick={() => setColor(c)}
                />
              ))}
            </div>
            <div className='os-picker-sizes' role='radiogroup' aria-label='Size'>
              {product.sizes.map((s) => (
                <button
                  key={s}
                  type='button'
                  role='radio'
                  aria-checked={s === size}
                  className={`size-btn${s === size ? ' is-selected' : ''}`}
                  onClick={() => {
                    setSize(s);
                    setError(false);
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
            {error && (
              <p className='co-error' role='alert'>
                <AlertCircle size={13} aria-hidden /> Select a size first.
              </p>
            )}
            <button type='button' className='btn btn-dark btn-sm btn-block' onClick={add}>ADD TO BAG</button>
          </div>
        )}
      </div>
    </article>
  );
}

export default function RecommendedProducts({ exclude }: { exclude: number[] }) {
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
          .filter((p: ApiProduct) => !exclude.includes(p.id) && p.inStock)
          .slice(0, 6);
        setItems(filtered);
      } catch (err) {
        console.error('Failed to load recommendations:', err);
        setItems([]);
      } finally {
        setIsLoading(false);
      }
    }
    fetchRecommendations();
  }, [exclude]);

  if (isLoading) {
    return (
      <section className='os-recs' aria-labelledby='os-recs-title'>
        <div className='section-head'>
          <h2 id='os-recs-title'>YOU MIGHT ALSO LIKE</h2>
        </div>
        <div className='os-rec-grid'>
          {[1, 2, 3].map((i) => (
            <div key={i} className='os-rec skeleton' />
          ))}
        </div>
      </section>
    );
  }

  if (items.length === 0) return null;

  return (
    <section className='os-recs' aria-labelledby='os-recs-title'>
      <div className='section-head'>
        <h2 id='os-recs-title'>YOU MIGHT ALSO LIKE</h2>
        <Link href='/#collection' className='text-link' onClick={() => selectQuick('ALL')}>
          View All <ArrowRight size={14} aria-hidden />
        </Link>
      </div>
      <div className='os-rec-grid'>
        {items.map((p) => (
          <RecCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}