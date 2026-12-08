import { formatPrice } from '@/data/products';
import type { DemoOrder } from '@/lib/orders';
import { orderPaymentStatus } from '@/lib/tracking';

export default function OrderTotalsCard({ order }: { order: DemoOrder }) {
  const { totals } = order;
  const paid = orderPaymentStatus(order) === 'paid';

  return (
    <section className="od-card" aria-labelledby="od-totals-title">
      <h2 id="od-totals-title">Order Summary</h2>
      <dl className="od-list">
        <div><dt>Subtotal (MRP)</dt><dd>{formatPrice(totals.mrp)}</dd></div>
        <div><dt>Product Discount</dt><dd className="is-green">{totals.productDiscount > 0 ? `−${formatPrice(totals.productDiscount)}` : formatPrice(0)}</dd></div>
        {totals.couponDiscount > 0 && (
          <div><dt>Coupon Discount{order.coupon ? ` (${order.coupon.code})` : ''}</dt><dd className="is-green">−${formatPrice(totals.couponDiscount)}</dd></div>
        )}
        <div><dt>Delivery Charges</dt><dd className={totals.delivery === 0 ? 'is-green' : ''}>{totals.delivery === 0 ? 'FREE' : formatPrice(totals.delivery)}</dd></div>
        <div className="od-grand"><dt>{paid ? 'Total Paid' : 'Order Total'}</dt><dd>{formatPrice(totals.total)}</dd></div>
      </dl>
      <p className="muted od-note">Inclusive of all taxes.{!paid && ' Nothing has been charged for this demo order.'}</p>
    </section>
  );
}