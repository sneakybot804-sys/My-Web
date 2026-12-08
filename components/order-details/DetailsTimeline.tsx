import { Check, Clock, Home, MapPin, Package, RotateCcw, Truck, XCircle, type LucideIcon } from 'lucide-react';
import { formatOrderDate } from '@/lib/delivery';
import type { DemoOrder, OrderStatus } from '@/lib/orders';
import { STAGES, currentStatus, stageIndex, stageTimestamp } from '@/lib/tracking';

type StepState = 'done' | 'current' | 'future' | 'closed';

interface Step {
  key: string;
  title: string;
  at?: string;
  state: StepState;
  icon: LucideIcon;
}

const ICONS: Record<string, LucideIcon> = {
  confirmed: Clock,
  processing: Package,
  shipped: Truck,
  out_for_delivery: MapPin,
  delivered: Home,
};

const MESSAGES: Record<OrderStatus, string> = {
  confirmed: 'Your order is confirmed and will be processed soon.',
  processing: 'Your order is being prepared.',
  shipped: 'Your order has been shipped.',
  out_for_delivery: 'Your order is out for delivery.',
  delivered: 'Your order has been delivered.',
  cancelled: 'This order was cancelled.',
  returned: 'This order was returned.',
};

function buildSteps(order: DemoOrder): Step[] {
  const status = currentStatus(order);
  const placed: Step = { key: 'placed', title: 'Order Placed', at: order.createdAt, state: 'done', icon: Check };

  if (status === 'cancelled' || status === 'returned') {
    return [
      placed,
      {
        key: status,
        title: status === 'cancelled' ? 'Cancelled' : 'Returned',
        at: stageTimestamp(order, status),
        state: 'closed',
        icon: status === 'cancelled' ? XCircle : RotateCcw,
      },
    ];
  }

  const index = stageIndex(status);
  const steps: Step[] = STAGES.map((stage, i) => {
    const done = i < index || status === 'delivered';
    return {
      key: stage.status,
      title: stage.title,
      at: i <= index ? stageTimestamp(order, stage.status) : undefined,
      state: done ? 'done' : i === index ? 'current' : 'future',
      icon: done ? Check : ICONS[stage.status],
    };
  });
  return [placed, ...steps];
}

export default function DetailsTimeline({ order }: { order: DemoOrder }) {
  const status = currentStatus(order);
  const steps = buildSteps(order);
  const closedAt = stageTimestamp(order, status);

  return (
    <section className="od-card" aria-labelledby="od-timeline-title">
      <h2 id="od-timeline-title">Order Status</h2>

      <ol className="od-steps">
        {steps.map((step) => {
          const Icon = step.icon;
          return (
            <li key={step.key} className={`od-step is-${step.state}`} aria-current={step.state === 'current' ? 'step' : undefined}>
              <span className="od-step-icon" aria-hidden>
                <Icon size={16} strokeWidth={step.state === 'done' ? 3 : 2} />
              </span>
              <span className="od-step-title">{step.title}</span>
              <span className="od-step-time muted">{step.at ? formatOrderDate(step.at) : step.state === 'future' ? 'Pending' : ''}</span>
            </li>
          );
        })}
      </ol>

      <p className={`od-status-msg${status === 'cancelled' ? ' is-closed' : ''}`} role="status">
        {MESSAGES[status]}
        {(status === 'delivered' || status === 'cancelled' || status === 'returned') && closedAt && (
          <span className="muted"> {formatOrderDate(closedAt)}</span>
        )}
      </p>
      <p className="muted od-note">Demo order: the status is the one saved on this device. No courier events are shown.</p>
    </section>
  );
}