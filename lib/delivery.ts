// Change the demo delivery window here only.
export const DELIVERY_WINDOW = { minDays: 3, maxDays: 6 };

/** Estimated delivery range based on the order creation time. This is an estimate, not a courier promise. */
export function estimateDelivery(createdAtIso: string): { from: Date; to: Date } | null {
  const base = new Date(createdAtIso);
  if (Number.isNaN(base.getTime())) return null;
  const from = new Date(base);
  from.setDate(from.getDate() + DELIVERY_WINDOW.minDays);
  const to = new Date(base);
  to.setDate(to.getDate() + DELIVERY_WINDOW.maxDays);
  return { from, to };
}

const short = (d: Date) => d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });

export const formatEstimate = (from: Date, to: Date): string => `${short(from)} \u2013 ${short(to)}`;

export const formatOrderDate = (iso: string): string => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Unavailable';
  return d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
};
