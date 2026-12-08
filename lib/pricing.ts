import type { CartItem } from '@/context/ShopContext';
import type { Coupon } from '@/data/coupons';
import { formatPrice, getProduct, type Category } from '@/data/products';

// Change shipping rules here only.
/** Orders with a merchandise subtotal at or above this amount ship free. */
export const FREE_SHIPPING_MIN = 999;
/** Demo delivery fee for orders below the free-shipping threshold. */
export const SHIPPING_FEE = 49;

export interface PricedLine {
  productId: number;
  name: string;
  image: string;
  color: string;
  size?: string;
  qty: number;
  price: number;
  originalPrice: number;
  category: Category;
}

/** Joins shared cart lines with catalogue data so checkout never keeps its own prices. */
export function buildLines(cart: CartItem[]): PricedLine[] {
  return cart.flatMap((item) => {
    const p = getProduct(item.productId);
    if (!p) return [];
    return [
      {
        productId: p.id,
        name: p.name,
        image: p.image,
        color: item.color,
        size: item.size,
        qty: item.qty,
        price: p.price,
        originalPrice: Math.max(p.originalPrice, p.price),
        category: p.category,
      },
    ];
  });
}

export type CouponEvaluation =
  | { ok: true; discount: number; eligibleSubtotal: number }
  | { ok: false; reason: string };

export function evaluateCoupon(coupon: Coupon, lines: PricedLine[]): CouponEvaluation {
  const eligible = lines
    .filter((l) => !coupon.excludedCategories?.includes(l.category))
    .reduce((sum, l) => sum + l.price * l.qty, 0);

  if (eligible === 0) {
    return { ok: false, reason: `${coupon.code} does not apply to the items in your bag.` };
  }
  if (eligible < coupon.minEligibleSubtotal) {
    return {
      ok: false,
      reason: `Add ${formatPrice(coupon.minEligibleSubtotal - eligible)} more of eligible items to use ${coupon.code} (minimum ${formatPrice(coupon.minEligibleSubtotal)}).`,
    };
  }

  let discount = coupon.type === 'percent' ? Math.round((eligible * coupon.value) / 100) : coupon.value;
  if (coupon.maxDiscount !== undefined) discount = Math.min(discount, coupon.maxDiscount);
  discount = Math.min(discount, eligible);
  return { ok: true, discount, eligibleSubtotal: eligible };
}

export interface Totals {
  itemCount: number;
  mrp: number;
  /** Sum of current (already discounted) prices. */
  merchandise: number;
  productDiscount: number;
  couponDiscount: number;
  /** Set when an applied coupon no longer qualifies. */
  couponIssue?: string;
  delivery: number;
  total: number;
  savings: number;
}

export function calcTotals(lines: PricedLine[], coupon: Coupon | null): Totals {
  const itemCount = lines.reduce((sum, l) => sum + l.qty, 0);
  const mrp = lines.reduce((sum, l) => sum + l.originalPrice * l.qty, 0);
  const merchandise = lines.reduce((sum, l) => sum + l.price * l.qty, 0);
  const productDiscount = mrp - merchandise;

  let couponDiscount = 0;
  let couponIssue: string | undefined;
  if (coupon) {
    const result = evaluateCoupon(coupon, lines);
    if (result.ok) couponDiscount = result.discount;
    else couponIssue = result.reason;
  }

  // Coupons never discount delivery. Free shipping is judged on the merchandise subtotal.
  const delivery = itemCount === 0 || merchandise >= FREE_SHIPPING_MIN ? 0 : SHIPPING_FEE;
  // merchandise already uses discounted prices, so productDiscount is not subtracted again.
  const total = Math.max(0, merchandise + delivery - couponDiscount);

  return {
    itemCount,
    mrp,
    merchandise,
    productDiscount,
    couponDiscount,
    couponIssue,
    delivery,
    total,
    savings: productDiscount + couponDiscount,
  };
}
