'use client';

import './order-success.css';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AlertCircle } from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { getOrder, type DemoOrder } from '@/lib/orders';
import CampaignBanner from './CampaignBanner';
import DeliveryAddressCard from './DeliveryAddressCard';
import OrderSuccessHero from './OrderSuccessHero';
import OrderSummaryCard from './OrderSummaryCard';
import OrderTimeline from './OrderTimeline';
import RecommendedProducts from './RecommendedProducts';

interface State {
  ready: boolean;
  order?: DemoOrder;
}

export default function OrderSuccessView({ orderId }: { orderId?: string }) {
  const { setPanel } = useShop();
  const [state, setState] = useState<State>({ ready: false });

  // The order is read from the saved record (not from the cart), so a refresh keeps working.
  useEffect(() => {
    setState({ ready: true, order: orderId ? getOrder(orderId) : undefined });
  }, [orderId]);

  if (!state.ready) return <div className='os-page os-loading' aria-busy='true' />;

  if (!state.order) {
    return (
      <div className='os-page'>
        <section className='container os-recovery' aria-labelledby='os-missing-title'>
          <AlertCircle size={36} aria-hidden />
          <h1 id='os-missing-title'>We could not find this order</h1>
          <p className='muted'>
            {orderId
              ? 'This order is not saved in this browser. Demo orders are only stored on the device where they were placed.'
              : 'No order was selected. Orders appear here right after you complete checkout.'}
          </p>
          <div className='os-actions'>
            <button type='button' className='btn btn-dark' onClick={() => setPanel('bag')}>VIEW SHOPPING BAG</button>
            <Link href='/' className='btn btn-outline'>GO TO HOME</Link>
          </div>
        </section>
      </div>
    );
  }

  const { order } = state;

  return (
    <div className='os-page'>
      <div className='container'>
        <OrderSuccessHero order={order} />

        <section className='os-info-grid' aria-label='Order details'>
          <OrderSummaryCard order={order} />
          <DeliveryAddressCard order={order} />
          <OrderTimeline order={order} />
        </section>

        <CampaignBanner />
        <RecommendedProducts exclude={order.items.map((i) => i.productId)} />
      </div>
    </div>
  );
}
