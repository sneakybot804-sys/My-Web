import Link from 'next/link';
import SmartImage from '@/components/SmartImage';
import { formatPrice } from '@/lib/format';
import type { DemoOrder } from '@/lib/orders';
import { PAYMENT_METHOD_LABEL, PAYMENT_STATUS_LABEL, orderPaymentStatus } from '@/lib/tracking';
import { useProductsByIds } from '@/lib/fetchProducts';
import { useMemo } from 'react';

export default function OrderDetailsCard({ order }: { order: DemoOrder }) {
  const { totals } = order;
  const payment = orderPaymentStatus(order);

  // Fetch product slugs for links
  const productIds = useMemo(() => order.items.map((item) => item.productId), [order.items]);
  const { productsMap } = useProductsByIds(productIds);

  const getProductLink = (productId: number) => {
    const product = productsMap.get(productId);
    return product?.slug ? `/products/${product.slug}` : `/product/${productId}`;
  };

  return (
    <section className='tr-card' aria-labelledby='tr-details-title'>
      <h2 id='tr-details-title'>Order Details</h2>

      <ul className='tr-items'>
        {order.items.map((item) => {
          const off = item.originalPrice > item.price ? Math.round((1 - item.price / item.originalPrice) * 100) : 0;
          const productLink = getProductLink(item.productId);
          return (
            <li key={`${item.productId}-${item.color}-${item.size ?? 'none'}`} className='tr-item'>
              <div className='tr-thumb'>
                <SmartImage src={item.image} alt={item.name} label={item.name} />
              </div>
              <div className='tr-item-info'>
                <Link href={productLink} className='tr-item-name'>{item.name}</Link>
                <p className='muted'>
                  Color: {item.color}
                  {item.size ? ` | Size: ${item.size}` : ''} | Qty: {item.qty}
                </p>
              </div>
              <div className='tr-item-price'>
                <strong>{formatPrice(item.price)}</strong>
                {off > 0 && (
                  <>
                    <s>{formatPrice(item.originalPrice)}</s>
                    <span className='tr-off'>{off}% OFF</span>
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <dl className='tr-totals'>
        <div><dt>Subtotal (MRP)</dt><dd>{formatPrice(totals.mrp)}</dd></div>
        <div><dt>Product Discount</dt><dd className='is-green'>{totals.productDiscount > 0 ? `−${formatPrice(totals.productDiscount)}` : formatPrice(0)}</dd></div>
        {totals.couponDiscount > 0 && (
          <div><dt>Coupon Discount{order.coupon ? ` (${order.coupon.code})` : ''}</dt><dd className='is-green'>{`−${formatPrice(totals.couponDiscount)}`}</dd></div>
        )}
        <div><dt>Delivery Charges</dt><dd className={totals.delivery === 0 ? 'is-green' : ''}>{totals.delivery === 0 ? 'FREE' : formatPrice(totals.delivery)}</dd></div>
        <div className='tr-grand'><dt>{payment === 'paid' ? 'Total Paid' : 'Order Total'}</dt><dd>{formatPrice(totals.total)}</dd></div>
        <div><dt>Payment Method</dt><dd>{PAYMENT_METHOD_LABEL[order.paymentMethod]}</dd></div>
        <div>
          <dt>Payment Status</dt>
          <dd><span className={`tr-pay tr-pay-${payment}`}>{PAYMENT_STATUS_LABEL[payment]}</span></dd>
        </div>
      </dl>
      {payment === 'demo' && <p className='muted tr-note-text'>Demo order: no payment was processed and nothing was charged.</p>}
    </section>
  );
}
