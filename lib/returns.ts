import type { DemoOrder } from './orders';
import { currentStatus, stageTimestamp } from './tracking';

// Draft return policy. Change the window here only; it is not confirmed store policy yet.
export const RETURN_WINDOW_DAYS = 7;

export const RETURN_REASONS = [
  'Size does not fit',
  'Item does not match the photos',
  'Received a wrong item',
  'Item is damaged or defective',
  'Changed my mind',
  'Other',
] as const;

/** Delivered orders are eligible until RETURN_WINDOW_DAYS after delivery (or after the order date if the delivery time was not recorded). */
export function isReturnEligible(order: DemoOrder, now: Date = new Date()): boolean {
  if (currentStatus(order) !== 'delivered') return false;
  const from = new Date(stageTimestamp(order, 'delivered') ?? order.createdAt);
  if (Number.isNaN(from.getTime())) return false;
  const deadline = new Date(from);
  deadline.setDate(deadline.getDate() + RETURN_WINDOW_DAYS);
  return now <= deadline;
}
