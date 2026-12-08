import type { DemoOrder, OrderStatus } from './orders';
import { estimateDelivery, formatEstimate, formatOrderDate } from './delivery';
import { currentStatus, stageTimestamp } from './tracking';

export const STATUS_TEXT: Record<OrderStatus, string> = {
  confirmed: 'Confirmed',
  processing: 'Processing',
  shipped: 'Shipped',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  returned: 'Returned',
};

export type OrderTab = 'all' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'returned';

/** The tabs have no Confirmed or Out for Delivery entry, so those fold into Processing and Shipped. */
export function statusGroup(order: DemoOrder): Exclude<OrderTab, 'all'> {
  switch (currentStatus(order)) {
    case 'confirmed':
    case 'processing':
      return 'processing';
    case 'shipped':
    case 'out_for_delivery':
      return 'shipped';
    case 'delivered':
      return 'delivered';
    case 'cancelled':
      return 'cancelled';
    default:
      return 'returned';
  }
}

/** The delivery, cancellation or return line for an order, using only dates that were really recorded. */
export function deliveryLine(order: DemoOrder): string {
  const status = currentStatus(order);
  if (status === 'delivered') {
    const at = stageTimestamp(order, 'delivered');
    return at ? `Delivered on ${formatOrderDate(at)}` : 'Delivered';
  }
  if (status === 'cancelled') {
    const at = stageTimestamp(order, 'cancelled');
    return at ? `Cancelled on ${formatOrderDate(at)}` : 'Cancelled';
  }
  if (status === 'returned') {
    const at = stageTimestamp(order, 'returned');
    return at ? `Returned on ${formatOrderDate(at)}` : 'Returned';
  }
  const est = estimateDelivery(order.createdAt);
  return est ? `Expected delivery: ${formatEstimate(est.from, est.to)} (estimate)` : 'Delivery estimate unavailable';
}

/** Search by order number or product name. Products have no SKU in the catalogue, so SKU is not searched. */
export function matchesQuery(order: DemoOrder, query: string): boolean {
  const q = query.trim().toLowerCase().replace(/^#/, '');
  if (!q) return true;
  return order.id.toLowerCase().includes(q) || order.items.some((i) => i.name.toLowerCase().includes(q));
}
