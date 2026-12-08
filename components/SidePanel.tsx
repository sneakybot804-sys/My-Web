'use client';

import { useEffect, useMemo } from 'react';
import Link from 'next/link';
import { Minus, Plus, X } from 'lucide-react';
import { useShop, type PanelKind } from '@/context/ShopContext';
import { formatPrice } from '@/lib/format';
import { useProductsByIds } from '@/lib/fetchProducts';
import SmartImage from './SmartImage';
import { Loader2 } from 'lucide-react';

export default function SidePanel({ kind, onClose }: { kind: PanelKind; onClose: () => void }) {
  const { cart, wishlist, removeFromCart, changeQty, toggleWishlist, addToCart, hydrated } = useShop();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  // Collect all unique product IDs from cart and wishlist
  const allProductIds = useMemo(() => {
    const ids = new Set<number>();
    cart.forEach((item) => ids.add(item.productId));
    wishlist.forEach((id) => ids.add(id));
    return Array.from(ids);
  }, [cart, wishlist]);

  const { productsMap, isLoading } = useProductsByIds(allProductIds);

  const bagLines = cart.flatMap((item) => {
    const product = productsMap.get(item.productId);
    return product ? [{ item, product }] : [];
  });
  const total = bagLines.reduce((sum, l) => sum + l.product.price * l.item.qty, 0);
  const wishProducts = wishlist.flatMap((id) => {
    const p = productsMap.get(id);
    return p ? [p] : [];
  });

  return (
    <div className='overlay' onClick={onClose}>
      <aside
        className='panel'
        role='dialog'
        aria-modal='true'
        aria-label={kind === 'bag' ? 'Shopping bag' : 'Wishlist'}
        onClick={(e) => e.stopPropagation()}
      >
        <div className='panel-head'>
          <h2>{kind === 'bag' ? 'Your Bag' : 'Wishlist'}</h2>
          <button type='button' className='icon-btn' onClick={onClose} aria-label='Close panel'>
            <X size={20} />
          </button>
        </div>

        <div className='panel-body'>
          {isLoading ? (
            <div className='panel-loading' role='status' aria-live='polite'>
              <Loader2 size={24} className='panel-spin' aria-hidden />
              <span>Loading...</span>
            </div>
          ) : !hydrated ? (
            <div className='panel-loading' role='status' aria-live='polite'>
              <Loader2 size={24} className='panel-spin' aria-hidden />
              <span>Loading...</span>
            </div>
          ) : kind === 'bag' &&
            (bagLines.length === 0 ? (
              <p className='muted'>Your bag is empty.</p>
            ) : (
              bagLines.map(({ item, product }) => (
                <div className='line' key={`${item.productId}-${item.color}-${item.size ?? 'none'}`}>
                  <div className='thumb'>
                    <SmartImage src={product.image} alt={product.name} label={product.name} />
                  </div>
                  <div className='line-info'>
                    <Link href={`/products/${product.slug}`} onClick={onClose} className='line-title'>
                      {product.name}
                    </Link>
                    <span className='muted'>
                      {item.color}
                      {item.size ? ` / ${item.size}` : ''}
                    </span>
                    <strong>{formatPrice(product.price)}</strong>
                    <div className='qty'>
                      <button type='button' onClick={() => changeQty(item.productId, item.color, item.size, -1)} aria-label='Decrease quantity'>
                        <Minus size={14} />
                      </button>
                      <span>{item.qty}</span>
                      <button type='button' onClick={() => changeQty(item.productId, item.color, item.size, 1)} aria-label='Increase quantity'>
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                  <button type='button' className='icon-btn' onClick={() => removeFromCart(item.productId, item.color, item.size)} aria-label={`Remove ${product.name}`}>
                    <X size={16} />
                  </button>
                </div>
              ))
            ))}

          {kind === 'wishlist' &&
            (isLoading || !hydrated ? (
              <div className='panel-loading' role='status' aria-live='polite'>
                <Loader2 size={24} className='panel-spin' aria-hidden />
                <span>Loading...</span>
              </div>
            ) : wishProducts.length === 0 ? (
              <p className='muted'>Your wishlist is empty.</p>
            ) : (
              wishProducts.map((product) => (
                <div className='line' key={product.id}>
                  <div className='thumb'>
                    <SmartImage src={product.image} alt={product.name} label={product.name} />
                  </div>
                  <div className='line-info'>
                    <Link href={`/products/${product.slug}`} onClick={onClose} className='line-title'>
                      {product.name}
                    </Link>
                    <strong>{formatPrice(product.price)}</strong>
                    <button
                      type='button'
                      className='btn btn-sm btn-dark'
                      disabled={!product.inStock}
                      onClick={() =>
                        addToCart(product.id, product.colors[0], {
                          size: product.sizes.includes('M') ? 'M' : product.sizes[0],
                        })
                      }
                    >
                      {product.inStock ? 'MOVE TO BAG' : 'SOLD OUT'}
                    </button>
                  </div>
                  <button type='button' className='icon-btn' onClick={() => toggleWishlist(product.id)} aria-label={`Remove ${product.name}`}>
                    <X size={16} />
                  </button>
                </div>
              ))
            ))}
        </div>

        {kind === 'bag' && bagLines.length > 0 && (
          <div className='panel-foot'>
            <div className='total'>
              <span>Subtotal</span>
              <strong>{formatPrice(total)}</strong>
            </div>
            <Link href='/checkout' className='btn btn-dark btn-block' onClick={onClose}>
              CHECKOUT
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
