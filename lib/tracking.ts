import type { DemoOrder, OrderStatus, PaymentStatus } from './orders';

export interface Stage {
  status: OrderStatus;
  title: string;
  description: string;
}

export const STAGES: Stage[] = [
  { status: 'confirmed', title: 'Order Confirmed', description: 'Your order has been placed successfully.' },
  { status: 'processing', title: 'Processing', description: 'Your order is being prepared.' },
  { status: 'shipped', title: 'Shipped', description: 'Your order has been shipped.' },
  { status: 'out_for_delivery', title: 'Out for Delivery', description: 'Your order is on the way.' },
  { status: 'delivered', title: 'Delivered', description: 'Your package has been delivered.' },
];

/** Orders saved without a status are confirmed. */
export const currentStatus = (order: DemoOrder): OrderStatus => order.status ?? 'confirmed';

/** Index of the status in the five-stage flow, or -1 for cancelled and returned. */
export const stageIndex = (status: OrderStatus): number => STAGES.findIndex((s) => s.status === status);

export const STATUS_LABEL: Record<OrderStatus, string> = {
  confirmed: 'confirmed',
  processing: 'being processed',
  shipped: 'shipped',
  out_for_delivery: 'out for delivery',
  delivered: 'delivered',
  cancelled: 'cancelled',
  returned: 'returned',
};

export const STATUS_MESSAGE: Record<OrderStatus, string> = {
  confirmed: 'Your order is confirmed',
  processing: 'Your order is being prepared',
  shipped: 'Your order is on its way',
  out_for_delivery: 'Your order is on its way',
  delivered: 'Your order has been delivered',
  cancelled: 'This order was cancelled',
  returned: 'This order was returned',
};

export const canChangeAddress = (status: OrderStatus): boolean => status === 'confirmed' || status === 'processing';
export const canCancel = canChangeAddress;
export const canReturn = (status: OrderStatus): boolean => status === 'delivered';

/** Demo orders never charge anything, so a missing payment status means demo. */
export const orderPaymentStatus = (order: DemoOrder): PaymentStatus => order.paymentStatus ?? 'demo';

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  pending: 'Pending',
  demo: 'Demo Order',
  paid: 'Paid',
  failed: 'Failed',
  refunded: 'Refunded',
  cod: 'Cash on Delivery',
};

export const PAYMENT_METHOD_LABEL: Record<DemoOrder['paymentMethod'], string> = {
  upi: 'UPI',
  card: 'Credit / Debit Card',
  netbanking: 'Net Banking',
  wallet: 'Wallet',
};

/** Timestamp for a stage, only when genuinely recorded. Confirmation time is the order creation time. */
export function stageTimestamp(order: DemoOrder, status: OrderStatus): string | undefined {
  const event = order.events?.find((e) => e.status === status);
  if (event) return event.at;
  return status === 'confirmed' ? order.createdAt : undefined;
}
