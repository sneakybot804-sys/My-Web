'use client';

import Link from 'next/link';
import { Copy, Truck } from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { copyText } from '@/lib/clipboard';
import type { DemoOrder } from '@/lib/orders';

export default function ShipmentCard({ order }: { order: DemoOrder }) {
  const { showToast } = useShop();
  const tracking = order.tracking;

  const copy = async () => {
    if (!tracking) return;
    const ok = await copyText(tracking.trackingId);
    showToast(ok ? 'Tracking ID copied' : 'Could not copy. Select the tracking ID and copy it manually.');
  };

  return (
    <section className="od-card" aria-labelledby="od-shipment-title">
      <h2 id="od-shipment-title"><Truck size={18} aria-hidden /> Shipment Details</h2>
      <dl className="od-list">
        <div><dt>Courier Partner</dt><dd>{tracking ? tracking.courier : 'Awaiting shipment'}</dd></div>
        <div>
          <dt>Tracking ID</dt>
          <dd className="od-wrap">
            {tracking ? tracking.trackingId : 'Awaiting shipment'}
            <button type="button" className="od-copy" onClick={copy} disabled={!tracking} aria-label="Copy tracking ID">
              <Copy size={15} aria-hidden />
            </button>
          </dd>
        </div>
      </dl>

      <Link href={`/track-order?orderId=${encodeURIComponent(order.id)}`} className="btn btn-outline od-full">TRACK PACKAGE</Link>
      {!tracking && <p className="muted od-note">No courier is assigned yet. The tracking page shows the saved order status.</p>}
    </section>
  );
}