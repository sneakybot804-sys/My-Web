'use client';

import { Calendar, Copy, Truck } from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { DELIVERY_WINDOW, estimateDelivery, formatEstimate, formatOrderDate } from '@/lib/delivery';
import { copyText } from '@/lib/clipboard';
import type { DemoOrder } from '@/lib/orders';
import { currentStatus, stageTimestamp } from '@/lib/tracking';

export default function OrderSummaryStrip({ order }: { order: DemoOrder }) {
  const { showToast } = useShop();
  const status = currentStatus(order);
  const estimate = estimateDelivery(order.createdAt);

  const copy = async () => {
    const ok = await copyText(order.id);
    showToast(ok ? 'Order ID copied' : 'Could not copy. Select the order ID and copy it manually.');
  };

  let deliveryTitle: string;
  let deliveryNote: string;
  if (status === 'delivered') {
    const at = stageTimestamp(order, 'delivered');
    deliveryTitle = 'Delivered';
    deliveryNote = at ? formatOrderDate(at) : 'Delivery date was not recorded';
  } else if (status === 'cancelled' || status === 'returned') {
    deliveryTitle = 'Not applicable';
    deliveryNote = `This order was ${status}`;
  } else if (estimate) {
    deliveryTitle = formatEstimate(estimate.from, estimate.to);
    deliveryNote = `${DELIVERY_WINDOW.minDays}\u2013${DELIVERY_WINDOW.maxDays} days. Estimate only, not a courier promise.`;
  } else {
    deliveryTitle = 'Unavailable';
    deliveryNote = 'We could not calculate an estimate for this order.';
  }

  return (
    <section className='tr-strip' aria-label='Order information'>
      <div className='tr-strip-item'>
        <span className='tr-strip-icon' aria-hidden><Truck size={22} /></span>
        <div>
          <p className='tr-strip-label'>Order Number</p>
          <p className='tr-strip-value'>
            <span className='tr-order-id'>{order.id}</span>
            <button type='button' className='tr-copy' onClick={copy} aria-label='Copy order ID'>
              <Copy size={15} aria-hidden />
            </button>
          </p>
          <p className='tr-strip-note'>Placed on {formatOrderDate(order.createdAt)}</p>
        </div>
      </div>

      <div className='tr-strip-item'>
        <span className='tr-strip-icon' aria-hidden><Calendar size={22} /></span>
        <div>
          <p className='tr-strip-label'>Estimated Delivery</p>
          <p className='tr-strip-value'>{deliveryTitle}</p>
          <p className='tr-strip-note'>{deliveryNote}</p>
        </div>
      </div>
    </section>
  );
}
