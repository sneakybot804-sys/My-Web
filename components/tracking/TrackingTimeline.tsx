import { Check, Home, MapPin, Package, RotateCcw, Truck, XCircle, type LucideIcon } from 'lucide-react';
import { estimateDelivery, formatEstimate, formatOrderDate } from '@/lib/delivery';
import type { DemoOrder, OrderStatus } from '@/lib/orders';
import { STAGES, currentStatus, stageIndex, stageTimestamp } from '@/lib/tracking';
import PackageStatusCard from './PackageStatusCard';

const PENDING_ICONS: Record<string, LucideIcon> = {
  confirmed: Check,
  processing: Package,
  shipped: Truck,
  out_for_delivery: MapPin,
  delivered: Home,
};

export default function TrackingTimeline({ order }: { order: DemoOrder }) {
  const status: OrderStatus = currentStatus(order);
  const index = stageIndex(status);
  const closed = status === 'cancelled' || status === 'returned';
  const estimate = estimateDelivery(order.createdAt);

  return (
    <section className='tr-card' aria-labelledby='tr-track-title'>
      <h2 id='tr-track-title'>Order Tracking</h2>

      <div className='tr-track-inner'>
        <div className='tr-track-left'>
          {closed ? (
            <div className='tr-closed' role='status'>
              {status === 'cancelled' ? <XCircle size={26} aria-hidden /> : <RotateCcw size={26} aria-hidden />}
              <div>
                <p className='tr-closed-title'>{status === 'cancelled' ? 'Order Cancelled' : 'Order Returned'}</p>
                <p className='muted'>
                  {status === 'cancelled'
                    ? 'This order was cancelled before delivery. Any refund depends on the payment status shown in Order Details.'
                    : 'This order was returned. Any refund depends on the payment status shown in Order Details.'}
                </p>
              </div>
            </div>
          ) : (
            <ol className='tr-timeline'>
              {STAGES.map((stage, i) => {
                const done = i <= index;
                const current = i === index;
                const at = stageTimestamp(order, stage.status);
                const Icon = done ? Check : PENDING_ICONS[stage.status];
                return (
                  <li key={stage.status} className={`tr-stage${done ? ' is-done' : ''}${current ? ' is-current' : ''}`} aria-current={current ? 'step' : undefined}>
                    <span className='tr-stage-icon' aria-hidden>
                      <Icon size={16} strokeWidth={done ? 3 : 2} />
                    </span>
                    <div>
                      <p className='tr-stage-title'>{stage.title}</p>
                      {at && <p className='muted tr-stage-time'>{formatOrderDate(at)}</p>}
                      <p className='muted tr-stage-text'>{stage.description}</p>
                      <p className='tr-stage-state'>{current ? 'Current status' : done ? 'Completed' : 'Upcoming'}</p>
                      {stage.status === 'delivered' && !done && estimate && (
                        <p className='muted tr-stage-text'>Estimated: {formatEstimate(estimate.from, estimate.to)} (estimate only)</p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
          <p className='muted tr-demo-note'>Demo order: tracking shows the status saved on this device. No courier is connected, so no scan events or shipment times are shown.</p>
        </div>

        <div className='tr-track-right'>
          <PackageStatusCard order={order} />
        </div>
      </div>
    </section>
  );
}
