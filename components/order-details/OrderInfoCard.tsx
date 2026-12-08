import { formatOrderDate } from '@/lib/delivery';
import { STATUS_TEXT } from '@/lib/orderDisplay';
import type { DemoOrder } from '@/lib/orders';
import { currentStatus, stageTimestamp } from '@/lib/tracking';

export default function OrderInfoCard({ order }: { order: DemoOrder }) {
  const status = currentStatus(order);
  const deliveredAt = stageTimestamp(order, 'delivered');
  const itemCount = order.items.reduce((sum, i) => sum + i.qty, 0);

  return (
    <section className="od-card" aria-labelledby="od-info-title">
      <h2 id="od-info-title">Order Information</h2>
      <dl className="od-list">
        <div><dt>Order Number</dt><dd className="od-wrap">#{order.id}</dd></div>
        <div><dt>Order Date</dt><dd>{formatOrderDate(order.createdAt)}</dd></div>
        {status === 'delivered' && <div><dt>Delivered On</dt><dd>{deliveredAt ? formatOrderDate(deliveredAt) : 'Date not recorded'}</dd></div>}
        <div><dt>Status</dt><dd><span className={`ac-status ac-status-${status}`}>{STATUS_TEXT[status]}</span></dd></div>
        <div><dt>Total Items</dt><dd>{itemCount}</dd></div>
      </dl>
      {order.demo && <p className="od-demo">Demo order</p>}
    </section>
  );
}