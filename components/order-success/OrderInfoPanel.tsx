import { Calendar, CheckCircle2, Truck } from 'lucide-react';
import { estimateDelivery, formatEstimate, formatOrderDate } from '@/lib/delivery';
import type { DemoOrder } from '@/lib/orders';

export default function OrderInfoPanel({ order }: { order: DemoOrder }) {
  const estimate = estimateDelivery(order.createdAt);

  return (
    <dl className='os-panel'>
      <div>
        <CheckCircle2 size={22} aria-hidden />
        <dt>Order Number</dt>
        <dd className='os-order-id'>{order.id}</dd>
      </div>
      <div>
        <Calendar size={22} aria-hidden />
        <dt>Order Date</dt>
        <dd>{formatOrderDate(order.createdAt)}</dd>
      </div>
      <div>
        <Truck size={22} aria-hidden />
        <dt>Estimated Delivery</dt>
        <dd>{estimate ? formatEstimate(estimate.from, estimate.to) : 'Unavailable'}</dd>
        <small>Estimate only, not a courier promise</small>
      </div>
    </dl>
  );
}
