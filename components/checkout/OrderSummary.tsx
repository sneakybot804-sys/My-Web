'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { Minus, Plus, X } from 'lucide-react';
import SmartImage from '@/components/SmartImage';
import { useShop } from '@/context/ShopContext';
import { formatPrice } from '@/lib/format';
import type { PricedLine } from '@/lib/pricing';
import { useProductsByIds } from '@/lib/fetchProducts';
import { Loader2 } from 'lucide-react';

interface OrderSummaryProps {
  lines: PricedLine[];
  itemCount: number;
  onEditBag: () => void;
}

export default function OrderSummary({ lines, itemCount, onEditBag }: OrderSummaryProps) {
  const { changeQty, removeFromCart } = useShop();

  // Fetch product slugs for links
  const productIds = useMemo(() => lines.map((l) => l.productId), [lines]);
  const { productsMap, isLoading } = useProductsByIds(productIds);

  const getProductLink = (productId: number) => {
    const product = productsMap.get(productId);
    return product?.slug ? `/products/${product.slug}` : `/product/${productId}`;
  };

  return (
    <div className='co-sum-items'>
      <div className='co-sum-head'>
        <h2>
          Order Summary <span className='muted'>({itemCount} {itemCount === 1 ? 'item' : 'items'})</span>
        </h2>
        <button type='button' className='co-link' onClick={onEditBag}>Edit Bag</button>
      </div>

      {isLoading ? (
        <div className='co-loading' role='status' aria-live='polite'>
          <Loader2 size={24} className='co-spin' aria-hidden />
          <span>Loading order summary...</span>
        </div>
      ) : lines.length === 0 ? (
        <div className='co-empty'>
          <p>Your bag is empty. Add something you love to continue.</p>
          <Link href='/#collection' className='btn btn-dark'>CONTINUE SHOPPING</Link>
        </div>
      ) : (
        <ul className='co-lines'>
          {lines.map((l) => {
            const productLink = getProductLink(l.productId);
            return (
              <li key={`${l.productId}-${l.color}-${l.size ?? 'none'}`} className='co-line'>
                <div className='co-thumb'>
                  <SmartImage src={l.image} alt={l.name} label={l.name} />
                </div>
                <div className='co-line-info'>
                  <Link href={productLink} className='co-line-name'>{l.name}</Link>
                  <p className='muted'>
                    Color: {l.color}
                    {l.size ? ` | Size: ${l.size}` : ''}
                  </p>
                  <div className='co-qty' role='group' aria-label={`Quantity for ${l.name}`}>
                    <button type='button' onClick={() => changeQty(l.productId, l.color, l.size, -1)} aria-label={l.qty === 1 ? `Remove ${l.name}` : 'Decrease quantity'}>
                      <Minus size={14} />
                    </button>
                    <span aria-live='polite'>{l.qty}</span>
                    <button type='button' onClick={() => changeQty(l.productId, l.color, l.size, 1)} aria-label='Increase quantity'>
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
                <div className='co-line-price'>
                  <strong>{formatPrice(l.price * l.qty)}</strong>
                  {l.originalPrice > l.price && (
                    <>
                      <span>{formatPrice(l.originalPrice * l.qty)}</span>
                    </>
                  )}
                  <button type='button' className='co-remove' onClick={() => removeFromCart(l.productId, l.color, l.size)} aria-label={`Remove ${l.name}`}>
                    <X size={14} />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}