'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Package } from 'lucide-react';
import SmartImage from '@/components/SmartImage';
import { formatPrice } from '@/data/products';
import { estimateDelivery, formatEstimate, formatOrderDate } from '@/lib/delivery';
import type { DemoOrder, OrderStatus } from '@/lib/orders';
import { currentStatus, stageTimestamp } from '@/lib/tracking';
import ActionMenu from './ActionMenu';

const STATUS_TEXT: Record<OrderStatus, string> = {
  confirmed: 'Confirmed',
  processing: 'Processing',
  shipped: 'Shipped',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  returned: 'Returned',
};

const PREVIEW = 3;

function deliveryLine(order: DemoOrder): string | null {
  const status = currentStatus(order);
  if (status === 'cancelled' || status === 'returned') return null;
  if (status === 'delivered') {
    const at = stageTimestamp(order, 'delivered');
    return at ? `Delivered on ${formatOrderDate(at)}` : 'Delivered';
  }
  const est = estimateDelivery(order.createdAt);
  return est ? `Estimated delivery: ${formatEstimate(est.from, est.to)}` : null;
}

interface RecentOrdersProps {
  orders: DemoOrder[];
  onBuyAgain: (order: DemoOrder) => void;
}

export default function RecentOrders({ orders, onBuyAgain }: RecentOrdersProps) {
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? orders : orders.slice(0, PREVIEW);

  return (
    <section id='orders' className='ac-card' aria-labelledby='ac-orders-title'>
      <div className='ac-card-head'>
        <h2 id='ac-orders-title'>Recent Orders</h2>
        {orders.length > PREVIEW && (
          <button type='button' className='ac-link' onClick={() => setShowAll((v) => !v)}>
            {showAll ? 'Show fewer orders' : <>View All Orders ({orders.length}) <ArrowRight size={14} aria-hidden /></>}
          </button>
        )}
      </div>

      {orders.length === 0 ? (
        <div className='ac-empty'>
          <Package size={40} strokeWidth={1.25} aria-hidden />
          <p><strong>No orders yet</strong></p>
          <p className='muted'>Orders you place on this device will appear here.</p>
          <Link href='/#collection' className='btn btn-dark'>CONTINUE SHOPPING</Link>
        </div>
      ) : (
        <ul className='ac-orders'>
          {visible.map((order) => {
            const first = order.items[0];
            const more = order.items.length - 1;
            const status = currentStatus(order);
            const delivery = deliveryLine(order);
            const trackHref = `/track-order?orderId=${encodeURIComponent(order.id)}`;
            return (
              <li key={order.id} className='ac-order'>
                <div className='ac-order-thumb'>
                  {first && <SmartImage src={first.image} alt={first.name} label={first.name} />}
                </div>

                <div className='ac-order-info'>
                  <p className='ac-order-name'>{first?.name}{more > 0 ? ` + ${more} more` : ''}</p>
                  {first && (
                    <p className='muted'>
                      Color: {first.color}
                      {first.size ? ` | Size: ${first.size}` : ''} | Qty: {first.qty}
                    </p>
                  )}
                  <p className='muted'>Order {order.id}</p>
                  <p className='muted'>Placed {formatOrderDate(order.createdAt)}</p>
                </div>

                <div className='ac-order-price'>
                  <strong>{formatPrice(order.totals.total)}</strong>
                  {order.totals.mrp > order.totals.total && <s>{formatPrice(order.totals.mrp)}</s>}
                </div>

                <div className='ac-order-status'>
                  <span className={`ac-status ac-status-${status}`}>{STATUS_TEXT[status]}</span>
                  {delivery && <p className='muted'>{delivery}</p>}
                </div>

                <div className='ac-order-actions'>
                  <Link href={trackHref} className='btn btn-outline ac-btn-sm'>TRACK ORDER</Link>
                  <button type='button' className='btn btn-dark ac-btn-sm' onClick={() => onBuyAgain(order)}>BUY AGAIN</button>
                  <ActionMenu
                    label={`More actions for order ${order.id}`}
                    items={[
                      { label: 'View Order', href: `/order-success?order=${encodeURIComponent(order.id)}` },
                      { label: 'Track Order', href: trackHref },
                    ]}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
