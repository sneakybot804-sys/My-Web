'use client';

import Link from 'next/link';
import SmartImage from '@/components/SmartImage';
import { formatPrice } from '@/lib/format';
import type { DemoOrder } from '@/lib/orders';
import { useProductsByIds } from '@/lib/fetchProducts';
import { useMemo } from 'react';

const PAYMENT_NAMES: Record<DemoOrder['paymentMethod'], string> = {
  upi: 'UPI',
  card: 'Credit / Debit Card',
  netbanking: 'Net Banking',
  wallet: 'Wallet',
};

export default function OrderSummaryCard({ order }: { order: DemoOrder }) {
  const { totals } = order;
  const count = order.items.reduce((sum, i) => sum + i.qty, 0);

  // Fetch product slugs for links
  const productIds = useMemo(() => order.items.map((item) => item.productId), [order.items]);
  const { productsMap } = useProductsByIds(productIds);

  const getProductLink = (productId: number) => {
    const product = productsMap.get(productId);
    return product?.slug ? `/products/${product.slug}` : `/product/${productId}`;
  };

  return (
    <section className='os-card' aria-labelledby='os-summary-title'>
      <h2 id='os-summary-title'>Order Summary</h2>
      <p className='muted os-count'>{count} {count === 1 ? 'item' : 'items'}</p>

      <ul className='os-items'>
        {order.items.map((item) => {
          const productLink = getProductLink(item.productId);
          return (
            <li key={`${item.productId}-${item.color}-${item.size ?? 'none'}`} className='os-item'>
              <div className='os-thumb'>
                <SmartImage src={item.image} alt={item.name} label={item.name} />
              </div>
              <div className='os-item-info'>
                <Link href={productLink} className='os-item-name'>{item.name}</Link>
                <p className='muted'>
                  Color: {item.color}
                  {item.size ? ` | Size: ${item.size}` : ''}
                </p>
                <p className='muted'>Qty: {item.qty}</p>
              </div>
              <strong>{formatPrice(item.price)}</strong>
            </li>
          );
        })}
      </ul>

      <dl className='os-totals'>
        <div>
          <dt>MRP</dt>
          <dd>{formatPrice(totals.mrp)}</dd>
        </div>
        <div>
          <dt>Product Discount</dt>
          <dd className='is-green'>{totals.productDiscount > 0 ? `−${formatPrice(totals.productDiscount)}` : formatPrice(0)}</dd>
        </div>
        {totals.couponDiscount > 0 && (
          <div>
            <dt>Coupon Discount{order.coupon ? ` (${order.coupon.code})` : ''}</dt>
            <dd className='is-green'>−{formatPrice(totals.couponDiscount)}</dd>
          </div>
        )}
        <div>
          <dt>Delivery Charges</dt>
          <dd className={totals.delivery === 0 ? 'is-green' : ''}>{totals.delivery === 0 ? 'FREE' : formatPrice(totals.delivery)}</dd>
        </div>
        <div className='os-grand'>
          <dt>Demo Order Total</dt>
          <dd>{formatPrice(totals.total)}</dd>
        </div>
      </dl>
      <p className='muted os-tax'>Inclusive of all taxes</p>

      <p className='os-badge'>Demo Order Created</p>
      <p className='muted os-tax'>Payment method selected: {PAYMENT_NAMES[order.paymentMethod]}. No payment was processed and nothing was charged.</p>
    </section>
  );
}