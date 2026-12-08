'use client';

import { Copy, ExternalLink } from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { copyText } from '@/lib/clipboard';
import type { DemoOrder } from '@/lib/orders';

export default function TrackingInfoCard({ order }: { order: DemoOrder }) {
  const { showToast } = useShop();
  const tracking = order.tracking;
  // Only https links are opened, so a bad stored value can never become a script or odd-scheme link.
  const liveUrl = tracking?.url && /^https:\/\//i.test(tracking.url) ? tracking.url : undefined;

  const copy = async () => {
    if (!tracking) return;
    const ok = await copyText(tracking.trackingId);
    showToast(ok ? 'Tracking ID copied' : 'Could not copy. Select the tracking ID and copy it manually.');
  };

  return (
    <section className='tr-card' aria-labelledby='tr-info-title'>
      <h2 id='tr-info-title'>Tracking Information</h2>

      <dl className='tr-info'>
        <div>
          <dt>Courier Partner</dt>
          <dd>{tracking ? tracking.courier : 'Awaiting shipment'}</dd>
        </div>
        <div>
          <dt>Tracking ID</dt>
          <dd>
            {tracking ? tracking.trackingId : 'Awaiting shipment'}
            <button type='button' className='tr-copy' onClick={copy} disabled={!tracking} aria-label='Copy tracking ID'>
              <Copy size={15} aria-hidden />
            </button>
          </dd>
        </div>
      </dl>

      {liveUrl ? (
        <a href={liveUrl} target='_blank' rel='noopener noreferrer' className='btn btn-outline tr-card-btn'>
          VIEW LIVE TRACKING <ExternalLink size={15} aria-hidden />
        </a>
      ) : (
        <>
          <button type='button' className='btn btn-outline tr-card-btn' disabled>VIEW LIVE TRACKING</button>
          <p className='muted tr-note-text'>
            {tracking ? 'No live tracking link is available for this shipment.' : 'Live tracking becomes available after dispatch. This demo has no courier connection.'}
          </p>
        </>
      )}
    </section>
  );
}
