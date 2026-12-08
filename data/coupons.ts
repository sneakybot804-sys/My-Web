import type { Category } from './products';

/**
 * Demo coupons only. There is no coupon backend; codes are validated against this list on the client.
 */
export interface Coupon {
  code: string;
  label: string;
  description: string;
  type: 'percent' | 'flat';
  value: number;
  /** Minimum subtotal of eligible items needed to use the coupon. */
  minEligibleSubtotal: number;
  /** Upper limit for percentage coupons. */
  maxDiscount?: number;
  excludedCategories?: Category[];
}

export const DEMO_COUPONS: Coupon[] = [
  {
    code: 'VYRO10',
    label: '10% off',
    description: '10% off eligible items (up to ₹500, minimum ₹499). Accessories are excluded.',
    type: 'percent',
    value: 10,
    minEligibleSubtotal: 499,
    maxDiscount: 500,
    excludedCategories: ['Accessories'],
  },
  {
    code: 'FLAT100',
    label: '₹100 off',
    description: '₹100 off when eligible items total ₹1,499 or more.',
    type: 'flat',
    value: 100,
    minEligibleSubtotal: 1499,
  },
];

export const findCoupon = (input: string): Coupon | undefined =>
  DEMO_COUPONS.find((c) => c.code === input.trim().toUpperCase());
