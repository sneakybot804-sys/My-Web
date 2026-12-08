/**
 * Coupon demo data store.
 *
 * Notes:
 * - This is a client-side demo store only; no backend coupon service exists.
 * - Coupons have status tracking: 'available' | 'used' | 'expired'
 * - Status changes are persisted to localStorage per user.
 */

import { DEMO_COUPONS, type Coupon as DemoCoupon } from '@/data/coupons';
import type { Category } from '@/data/products';

export type CouponStatus = 'available' | 'used' | 'expired';

/** Extended coupon with UI-specific fields */
export interface UserCoupon {
  code: string;
  label: string;
  description: string;
  minOrder: string;
  validUntil: string;
  applicableOn: string;
  type: 'percent' | 'flat' | 'shipping';
  badge: string;
  terms: string;
  status: CouponStatus;
  usedAt?: string;
  discountValue?: number;
  maxDiscount?: number;
  minEligibleSubtotal?: number;
}

const COUPONS_KEY = 'vyro:user-coupons:v1';

/** Convert demo coupons to user coupons with status */
function demoToUserCoupon(demo: {
  code: string;
  label: string;
  description: string;
  type: 'percent' | 'flat' | 'shipping';
  value: number;
  minEligibleSubtotal: number;
  maxDiscount?: number;
  excludedCategories?: Category[];
}): UserCoupon {
  const now = new Date();
  // Use a far future date for demo coupons since they don't have expiry
  const expiry = new Date(now.getFullYear() + 1, now.getMonth(), now.getDate());
  const isExpired = expiry < now;

  // Determine display values based on coupon type
  let minOrder = '₹0';
  let applicableOn = 'All Products';
  let badge = 'Special Offer';
  let terms = demo.description;
  let type: 'percent' | 'flat' | 'shipping' = demo.type;

  if (demo.type === 'percent') {
    minOrder = `₹${demo.minEligibleSubtotal.toLocaleString('en-IN')}`;
    applicableOn = demo.excludedCategories?.length
      ? `All except ${demo.excludedCategories.join(', ')}`
      : 'All Products';
    badge = 'For You';
    terms = `${demo.description} Maximum discount: ${demo.maxDiscount ? `₹${demo.maxDiscount.toLocaleString('en-IN')}` : 'No limit'}. Valid until ${expiry.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}.`;
  } else if (demo.type === 'flat') {
    minOrder = `₹${demo.minEligibleSubtotal.toLocaleString('en-IN')}`;
    applicableOn = 'All Products';
    badge = 'Flat Discount';
    terms = `${demo.description} Valid until ${expiry.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}.`;
  } else if (demo.type === 'shipping') {
    minOrder = `₹${demo.minEligibleSubtotal.toLocaleString('en-IN')}`;
    applicableOn = 'All Products';
    badge = 'Free Shipping';
    terms = `${demo.description} Valid until ${expiry.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}.`;
  }

  return {
    code: demo.code,
    label: demo.label,
    description: demo.description,
    minOrder,
    validUntil: expiry.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    applicableOn,
    type,
    badge,
    terms,
    discountValue: demo.value,
    maxDiscount: demo.maxDiscount,
    minEligibleSubtotal: demo.minEligibleSubtotal,
    status: isExpired ? 'expired' : 'available',
  };
}

const seedUserCoupons = (): UserCoupon[] => {
  // Additional demo coupons for the My Coupons page
  type ExtendedDemoCoupon = {
    code: string;
    label: string;
    description: string;
    type: 'percent' | 'flat' | 'shipping';
    value: number;
    minEligibleSubtotal: number;
    maxDiscount?: number;
    excludedCategories?: Category[];
  };

  const additionalCoupons: ExtendedDemoCoupon[] = [
    {
      code: 'WELCOME20',
      label: '20% OFF',
      description: '20% OFF up to ₹300',
      type: 'percent',
      value: 20,
      minEligibleSubtotal: 999,
      maxDiscount: 300,
      excludedCategories: ['Accessories'],
    },
    {
      code: 'VYRO500',
      label: '₹500 OFF',
      description: 'Get ₹500 OFF',
      type: 'flat',
      value: 500,
      minEligibleSubtotal: 2499,
      excludedCategories: [],
    },
    {
      code: 'FREESHIP',
      label: 'FREE SHIPPING',
      description: 'FREE SHIPPING',
      type: 'shipping',
      value: 0,
      minEligibleSubtotal: 999,
      excludedCategories: [],
    },
    {
      code: 'VYRO15',
      label: '15% OFF',
      description: '15% OFF up to ₹250',
      type: 'percent',
      value: 15,
      minEligibleSubtotal: 799,
      maxDiscount: 250,
      excludedCategories: ['Bottomwear', 'Jackets', 'Accessories'],
    },
  ];

  const allCoupons = [...DEMO_COUPONS, ...additionalCoupons];
  return allCoupons.map(demoToUserCoupon);
};

export function loadUserCoupons(): UserCoupon[] {
  try {
    const raw = window.localStorage.getItem(COUPONS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as UserCoupon[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        // Check for expired coupons and update status
        const now = new Date();
        return parsed.map(c => {
          const expiry = new Date(c.validUntil);
          if (c.status === 'available' && expiry < now) {
            return { ...c, status: 'expired' as CouponStatus };
          }
          return c;
        });
      }
    }
  } catch {
    /* corrupted storage — fall back to seed */
  }
  return seedUserCoupons();
}

export function saveUserCoupons(list: UserCoupon[]): boolean {
  try {
    window.localStorage.setItem(COUPONS_KEY, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}

export function useCoupon(code: string): boolean {
  const list = loadUserCoupons();
  const idx = list.findIndex(c => c.code === code);
  if (idx === -1) return false;
  if (list[idx].status !== 'available') return false;
  list[idx] = { ...list[idx], status: 'used', usedAt: new Date().toISOString() };
  return saveUserCoupons(list);
}

export function getCouponStats(coupons: UserCoupon[]) {
  return {
    total: coupons.length,
    available: coupons.filter(c => c.status === 'available').length,
    used: coupons.filter(c => c.status === 'used').length,
    expired: coupons.filter(c => c.status === 'expired').length,
  };
}

export function filterCoupons(coupons: UserCoupon[], filter: 'all' | 'available' | 'used' | 'expired', search?: string) {
  return coupons.filter(c => {
    if (filter !== 'all' && c.status !== filter) return false;
    if (search) {
      const s = search.toLowerCase();
      if (!c.code.toLowerCase().includes(s) && !c.label.toLowerCase().includes(s) && !c.description.toLowerCase().includes(s)) {
        return false;
      }
    }
    return true;
  });
}