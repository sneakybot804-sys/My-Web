'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Check, Heart, ShoppingBag, Star } from 'lucide-react';
import SmartImage from '@/components/SmartImage';
import { getDetails, type GalleryItem } from '@/data/productDetails';
import { colorHex, formatPrice } from '@/lib/format';
import { type ApiProduct } from '@/data/apiProducts';

interface WishlistCardProps {
  product: ApiProduct;
  selected: boolean;
  onSelect: (id: number) => void;
  color: string;
  onColor: (id: number, color: string) => void;
  onAdd: (product: ApiProduct) => void;
  onRemove: (product: ApiProduct) => void;
}

const VISIBLE_COLORS = 4;

export default function WishlistCard({ product, selected, onSelect, color, onColor, onAdd, onRemove }: WishlistCardProps) {
  const [busy, setBusy] = useState(false);
  const href = `/products/${product.slug}`;

  // Hover image swap only when the product really has a second image.
  const images = getDetails(product).gallery.filter((i): i is Extract<GalleryItem, { type: 'image' }> => i.type === 'image');
  const hoverSrc = images.length > 1 ? images[1].src : undefined;

  const hiddenColors = product.colors.length - VISIBLE_COLORS;

  // Ignore repeated clicks while the add is being handled.
  const add = () => {
    if (busy) return;
    setBusy(true);
    onAdd(product);
    setTimeout(() => setBusy(false), 600);
  };

  return (
    <article className={`wl-card${selected ? ' is-selected' : ''}`}>
      <div className='wl-media'>
        <Link href={href} className='card-img-link' aria-label={`View ${product.name}`}>
          <SmartImage src={product.image} alt={product.name} label={product.name} />
          {hoverSrc && (
            <span className='wl-hover' aria-hidden>
              <SmartImage src={hoverSrc} alt='' label='' />
            </span>
          )}
        </Link>

        <label className='wl-check'>
          <input type='checkbox' checked={selected} onChange={() => onSelect(product.id)} />
          <span className='wl-box' aria-hidden>{selected && <Check size={13} strokeWidth={3} />}</span>
          <span className='sr-only'>Select {product.name}</span>
        </label>

        {product.badge && <span className={`badge badge-${product.badge.toLowerCase()}`}>{product.badge}</span>}

        <button type='button' className='wish is-on' aria-label={`Remove ${product.name} from wishlist`} onClick={() => onRemove(product)}>
          <Heart size={16} fill='currentColor' />
        </button>
      </div>

      <div className='wl-body'>
        <Link href={href} className='card-title'>{product.name}</Link>

        <div className='rating'>
          <Star size={12} fill='currentColor' aria-hidden />
          <span>{product.rating}</span>
          <span className='muted'>({product.reviews})</span>
        </div>

        <div className='price-row'>
          <strong>{formatPrice(product.price)}</strong>
          {product.originalPrice > product.price && <span>{formatPrice(product.originalPrice)}</span>}
          {product.discount > 0 && <span className='off'>{product.discount}% OFF</span>}
        </div>

        <div className='wl-colors' role='radiogroup' aria-label={`${product.name} color`}>
          {product.colors.slice(0, VISIBLE_COLORS).map((c) => (
            <button
              key={c}
              type='button'
              role='radio'
              aria-checked={c === color}
              aria-label={c}
              title={c}
              className={`dot-swatch${c === color ? ' is-selected' : ''}`}
              style={{ background: colorHex(c) }}
              onClick={() => onColor(product.id, c)}
            />
          ))}
          {hiddenColors > 0 && <span className='muted wl-more'>+{hiddenColors} more</span>}
        </div>

        <button type='button' className='btn btn-dark btn-block wl-add' onClick={add} disabled={!product.inStock || busy}>
          <ShoppingBag size={15} aria-hidden /> {product.inStock ? 'ADD TO BAG' : 'SOLD OUT'}
        </button>
      </div>
    </article>
  );
}