'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { colorHex, formatPrice } from '@/lib/format';
import { type ApiProduct } from '@/data/apiProducts';
import SmartImage from './SmartImage';

export default function ProductCard({ product }: { product: ApiProduct }) {
  const { addToCart, toggleWishlist, isWished } = useShop();
  const [color, setColor] = useState(product.colors[0]);
  const wished = isWished(product.id);
  const href = `/products/${product.slug}`;

  return (
    <article className="card">
      <div className="card-media">
        <Link href={href} className="card-img-link" aria-label={`View ${product.name}`}>
          <SmartImage src={product.image} alt={product.name} label={product.name} />
        </Link>
        {product.badge && (
          <span className={`badge badge-${product.badge.toLowerCase()}`}>{product.badge}</span>
        )}
        <button
          type="button"
          className={`wish${wished ? ' is-on' : ''}`}
          aria-pressed={wished}
          aria-label={wished ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          onClick={() => toggleWishlist(product.id)}
        >
          <Heart size={16} fill={wished ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="card-body">
        <div className="card-swatches">
          {product.colors.slice(0, 3).map((name) => (
            <button
              type="button"
              key={name}
              className={`dot-swatch${color === name ? ' is-selected' : ''}`}
              style={{ background: colorHex(name) }}
              aria-label={`${name}${color === name ? ' (selected)' : ''}`}
              aria-pressed={color === name}
              onClick={() => setColor(name)}
            />
          ))}
        </div>

        <Link href={href} className="card-title">{product.name}</Link>

        <div className="price-row">
          <strong>{formatPrice(product.price)}</strong>
          <s>{formatPrice(product.originalPrice)}</s>
          <span className="off">{product.discount}% OFF</span>
        </div>

        <div className="rating">
          <Star size={12} fill="currentColor" aria-hidden />
          <span>{product.rating}</span>
          <span className="muted">({product.reviews})</span>
        </div>

        <button
          type="button"
          className="btn btn-dark btn-sm btn-block"
          disabled={!product.inStock}
          onClick={() =>
            addToCart(product.id, color, {
              size: product.sizes.includes('M') ? 'M' : product.sizes[0],
            })
          }
        >
          <ShoppingBag size={13} /> {product.inStock ? 'ADD TO BAG' : 'SOLD OUT'}
        </button>
      </div>
    </article>
  );
}
