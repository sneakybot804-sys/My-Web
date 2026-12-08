import Link from 'next/link';
import { Check, Home, MapPin, Package, Truck, type LucideIcon } from 'lucide-react';
import { formatOrderDate } from '@/lib/delivery';
import type { DemoOrder, OrderStatus } from '@/lib/orders';

interface Stage {
  status: OrderStatus;
  title: string;
  text: string;
  icon: LucideIcon;
}

const STAGES: Stage[] = [
  { status: 'confirmed', title: 'Order Confirmed', text: 'Your demo order has been created.', icon: Check },
  { status: 'processing', title: 'Processing', text: 'Your items are being packed.', icon: Package },
  { status: 'shipped', title: 'Shipped', text: 'Your order is on its way.', icon: Truck },
  { status: 'out_for_delivery', title: 'Out for Delivery', text: 'Your order is arriving today.', icon: MapPin },
  { status: 'delivered', title: 'Delivered', text: 'Your order has been delivered.', icon: Home },
];

export default function OrderTimeline({ order }: { order: DemoOrder }) {
  // Orders saved without a status are confirmed.
  const currentIndex = Math.max(0, STAGES.findIndex((s) => s.status === (order.status ?? 'confirmed')));

  return (
    <section className='os-card' aria-labelledby='os-track-title'>
      <h2 id='os-track-title'>Order Tracking</h2>

      <ol className='os-timeline'>
        {STAGES.map((stage, i) => {
          const done = i <= currentIndex;
          const next = i === currentIndex + 1;
          const Icon = stage.icon;
          return (
            <li key={stage.status} className={`os-stage${done ? ' is-done' : ''}`}>
              <span className='os-stage-icon' aria-hidden>
                <Icon size={16} />
              </span>
              <div>
                <p className='os-stage-title'>{stage.title}</p>
                <p className='muted os-stage-text'>{stage.text}</p>
                {i === 0 && done && <p className='muted os-stage-time'>{formatOrderDate(order.createdAt)}</p>}
                <p className='os-stage-state'>{done ? 'Completed' : next ? 'Awaiting fulfillment' : 'Pending'}</p>
              </div>
            </li>
          );
        })}
      </ol>

      <p className='muted os-tax'>Demo order: no courier is connected, so later stages stay pending.</p>
      <Link href={`/track-order?order=${encodeURIComponent(order.id)}`} className='co-link os-track-link'>View Full Tracking</Link>
    </section>
  );
}
