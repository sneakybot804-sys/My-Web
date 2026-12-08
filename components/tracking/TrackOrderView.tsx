'use client';

import '@/components/order-success/order-success.css';
import './tracking.css';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { getOrder, type DemoOrder } from '@/lib/orders';
import DeliveryAddressCard from './DeliveryAddressCard';
import OrderDetailsCard from './OrderDetailsCard';
import OrderHelpCard from './OrderHelpCard';
import OrderLookupForm from './OrderLookupForm';
import OrderSummaryStrip from './OrderSummaryStrip';
import SupportModal, { type SupportTopic } from './SupportModal';
import TrackingBanner from './TrackingBanner';
import TrackingFaq from './TrackingFaq';
import TrackingInfoCard from './TrackingInfoCard';
import TrackingRecommendations from './TrackingRecommendations';
import TrackingTimeline from './TrackingTimeline';

interface State {
  ready: boolean;
  order?: DemoOrder;
}

export default function TrackOrderView({ orderId }: { orderId?: string }) {
  const [state, setState] = useState<State>({ ready: false });
  const [topic, setTopic] = useState<SupportTopic | null>(null);

  // Orders come from this device's saved records (demo store). There is no server lookup.
  useEffect(() => {
    setState({ ready: true, order: orderId ? getOrder(orderId) : undefined });
  }, [orderId]);

  const head = (
    <>
      <nav className='tr-bc' aria-label='Breadcrumb'>
        <ol>
          <li><Link href='/'>Home</Link></li>
          <li><ChevronRight size={12} aria-hidden /><Link href='/account'>My Account</Link></li>
          <li><ChevronRight size={12} aria-hidden /><span>Orders</span></li>
          <li><ChevronRight size={12} aria-hidden /><span aria-current='page'>Track Order</span></li>
        </ol>
      </nav>
      <h1 className='tr-title'>TRACK YOUR ORDER</h1>
      <p className='tr-sub'>Stay updated with your order status.</p>
    </>
  );

  if (!state.ready) return <div className='tr-page tr-loading' aria-busy='true' />;

  if (!state.order) {
    return (
      <div className='tr-page'>
        <div className='container'>
          {head}
          <OrderLookupForm initialId={orderId} notFoundId={orderId} />
        </div>
      </div>
    );
  }

  const { order } = state;

  return (
    <div className='tr-page'>
      <div className='container'>
        {head}

        <div className='tr-grid'>
          <div className='tr-col'>
            <OrderSummaryStrip order={order} />
            <TrackingTimeline order={order} />
            <div className='tr-pair'>
              <DeliveryAddressCard order={order} onSupport={setTopic} />
              <OrderHelpCard onSupport={setTopic} />
            </div>
          </div>

          <div className='tr-col'>
            <TrackingBanner />
            <OrderDetailsCard order={order} />
            <TrackingInfoCard order={order} />
            <TrackingFaq />
          </div>
        </div>

        <TrackingRecommendations exclude={order.items.map((i) => i.productId)} />
      </div>

      {topic && <SupportModal topic={topic} order={order} onClose={() => setTopic(null)} />}
    </div>
  );
}
