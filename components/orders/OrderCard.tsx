'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import SmartImage from '@/components/SmartImage';
import ActionMenu from '@/components/account/ActionMenu';
import { formatPrice } from '@/lib/format';
import { formatOrderDate } from '@/lib/delivery';
import { deliveryLine, STATUS_TEXT } from '@/lib/orderDisplay';
import type { DemoOrder } from '@/lib/orders';
import { isReturnEligible } from '@/lib/returns';
import { canCancel, currentStatus } from '@/lib/tracking';
import { useProductsByIds } from '@/lib/fetchProducts';

interface OrderCardProps {
  order: DemoOrder;
  onBuyAgain: (order: DemoOrder) => void;
  onDetails: (order: DemoOrder) => void;
  onCancel: (order: DemoOrder) => void;
  onReturn: (order: DemoOrder) => void;
}

export default function OrderCard({ order, onBuyAgain, onDetails, onCancel, onReturn }: OrderCardProps) {
  const [expanded, setExpanded] = useState(false);
  const status = currentStatus(order);
  const items = expanded ? order.items : order.items.slice(0, 1);
  const more = order.items.length - 1;
  const cancellable = canCancel(status);
  const returnable = isReturnEligible(order);
  const trackHref = `/track-order?orderId=${encodeURIComponent(order.id)}`;

  // Fetch product slugs for links
  const productIds = useMemo(() => order.items.map((item) => item.productId), [order.items]);
  const { productsMap } = useProductsByIds(productIds);

  const getProductLink = (productId: number) => {
    const product = productsMap.get(productId);
    return product?.slug ? `/products/${product.slug}` : `/product/${productId}`;
  };

  // Only actions that can really be performed are offered.
  const menu = [
    { label: 'View Details', onSelect: () => onDetails(order) },
    { label: 'Track Order', href: trackHref },
    ...(cancellable ? [{ label: 'Cancel Order', onSelect: () => onCancel(order), danger: true }] : []),
    ...(returnable ? [{ label: 'Return / Exchange', onSelect: () => onReturn(order) }] : []),
  ];

  return (
    <article className='or-card' aria-label={`Order ${order.id}`}>
      <header className='or-card-head'>
        <div>
          <h2 className='or-order-id'>Order #{order.id}</h2>
          <p className='muted'>Placed on {formatOrderDate(order.createdAt)}</p>
        </div>
        <div className='or-badges'>
          {order.demo && <span className='or-demo'>Demo order</span>}
          <span className={`ac-status ac-status-${status}`}>{STATUS_TEXT[status]}</span>
        </div>
      </header>

      <ul className='or-items'>
        {items.map((item) => {
          const off = item.originalPrice > item.price ? Math.round((1 - item.price / item.originalPrice) * 100) : 0;
          const productLink = getProductLink(item.productId);
          return (
            <li key={`${item.productId}-${item.color}-${item.size ?? 'none'}`} className='or-item'>
              <div className='or-thumb'>
                <SmartImage src={item.image} alt={item.name} label={item.name} />
              </div>
              <div className='or-item-info'>
                <Link href={productLink} className='or-item-name'>{item.name}</Link>
                <p className='muted'>
                  Color: {item.color}
                  {item.size ? ` | Size: ${item.size}` : ''} | Qty: {item.qty}
                </p>
              </div>
              <div className='or-item-price'>
                <strong>{formatPrice(item.price)}</strong>
                {off > 0 && (
                  <>
                    <s>{formatPrice(item.originalPrice)}</s>
                    <span className='or-off'>{off}% OFF</span>
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {more > 0 && (
        <button type='button' className='or-more' aria-expanded={expanded} onClick={() => setExpanded((v) => !v)}>
          {expanded ? 'Show fewer items' : `+${more} more ${more === 1 ? 'item' : 'items'}`}
        </button>
      )}

      <footer className='or-card-foot'>
        <div>
          <p className='or-delivery'>{deliveryLine(order)}</p>
          <p className='muted or-total'>Order total <strong>{formatPrice(order.totals.total)}</strong></p>
        </div>

        <div className='or-actions'>
          <Link href={trackHref} className='btn btn-outline ac-btn-sm'>TRACK ORDER</Link>
          <button type='button' className='btn btn-dark ac-btn-sm' onClick={() => onBuyAgain(order)}>BUY AGAIN</button>
          {returnable && (
            <button type='button' className='btn btn-outline ac-btn-sm' onClick={() => onReturn(order)}>RETURN / EXCHANGE</button>
          )}
          <button type='button' className='btn btn-outline ac-btn-sm' onClick={() => onDetails(order)}>VIEW DETAILS</button>
          <ActionMenu label={`More actions for order ${order.id}`} items={menu} />
        </div>
      </footer>
    </article>
  );
}
