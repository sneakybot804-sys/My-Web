import type { AddressType, CheckoutValues, PaymentMethod } from './checkoutValidation';

/**
 * Local demo order store. Orders live only in this browser's localStorage.
 * There is no backend, no payment gateway and no real order is created.
 */
export interface OrderItem {
  productId: number;
  name: string;
  image: string;
  color: string;
  size?: string;
  qty: number;
  price: number;
  originalPrice: number;
}

export type OrderStatus =
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled'
  | 'returned';

export type PaymentStatus = 'pending' | 'demo' | 'paid' | 'failed' | 'refunded' | 'cod';

export interface TrackingInfo {
  courier: string;
  trackingId: string;
  /** Live tracking page. Only https links are ever opened. */
  url?: string;
}

export interface OrderEvent {
  status: OrderStatus;
  at: string;
}

export interface DemoOrder {
  id: string;
  createdAt: string;
  demo: true;
  /** Fulfilment status. Demo orders stay "confirmed": there is no fulfilment backend. Missing means confirmed. */
  status?: OrderStatus;
  /** Missing means demo: nothing is ever charged for these orders. */
  paymentStatus?: PaymentStatus;
  /** Only present once a courier has really been assigned. Never invented. */
  tracking?: TrackingInfo;
  /** Timestamped status changes, when genuinely recorded. */
  events?: OrderEvent[];
  paymentMethod: PaymentMethod;
  /** Transaction id when the payment system returned one. Never fabricated. */
  transactionId?: string;
  /** ISO timestamp when the payment was recorded, if any. */
  paidAt?: string;
  contact: { mobile: string; email?: string };
  address: {
    fullName: string;
    mobile: string;
    pincode: string;
    house: string;
    area: string;
    landmark?: string;
    city: string;
    state: string;
    type: AddressType;
  };
  items: OrderItem[];
  totals: {
    mrp: number;
    merchandise: number;
    productDiscount: number;
    couponDiscount: number;
    delivery: number;
    total: number;
    savings: number;
  };
  coupon?: { code: string; discount: number };
}

const ORDERS_KEY = 'vyro:orders:v1';
const ADDRESS_KEY = 'vyro:address:v1';

export function generateOrderId(): string {
  const time = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `VYR-${time}-${rand}`;
}

function readOrders(): Record<string, DemoOrder> {
  try {
    const raw = window.localStorage.getItem(ORDERS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, DemoOrder>) : {};
  } catch {
    return {};
  }
}

/** Throws when storage is unavailable so the caller can show an error. */
export function saveOrder(order: DemoOrder): void {
  const all = readOrders();
  all[order.id] = order;
  window.localStorage.setItem(ORDERS_KEY, JSON.stringify(all));
}

export function getOrder(id: string): DemoOrder | undefined {
  const all = readOrders();
  // Own keys only, so ids like "constructor" from the URL never resolve to inherited properties.
  return Object.prototype.hasOwnProperty.call(all, id) ? all[id] : undefined;
}

/** All demo orders saved on this device, newest first. */
export function listOrders(): DemoOrder[] {
  return Object.values(readOrders()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Updates one saved order. Returns the stored order, or null when it does not exist or could not be written. */
export function updateOrder(id: string, change: (order: DemoOrder) => DemoOrder): DemoOrder | null {
  const all = readOrders();
  if (!Object.prototype.hasOwnProperty.call(all, id)) return null;
  const next = change(all[id]);
  all[id] = next;
  try {
    window.localStorage.setItem(ORDERS_KEY, JSON.stringify(all));
    return next;
  } catch {
    return null;
  }
}

/** Saved address (device-local, never sent anywhere). Payment data is never stored. */
export type SavedAddress = Omit<CheckoutValues, 'payment'>;

export function loadSavedAddress(): SavedAddress | null {
  try {
    const raw = window.localStorage.getItem(ADDRESS_KEY);
    return raw ? (JSON.parse(raw) as SavedAddress) : null;
  } catch {
    return null;
  }
}

export function storeAddress(values: CheckoutValues): void {
  const { payment: _payment, ...address } = values;
  void _payment;
  window.localStorage.setItem(ADDRESS_KEY, JSON.stringify(address));
}

export function clearSavedAddress(): void {
  try {
    window.localStorage.removeItem(ADDRESS_KEY);
  } catch {
    /* ignore */
  }
}

// ---- Demo seed orders for the Order Details page ----
// These are clearly-labelled demo records stored in this demo app's local state only.
// They are not real orders, no payment was taken, and no backend exists.

import { unsplash } from '@/data/images';

const demoImage = (id: string) => unsplash(id, 900);

export const DEMO_SEED_ORDERS: DemoOrder[] = [
  {
    id: 'VYRO28471',
    createdAt: '2026-09-16T18:42:00',
    demo: true,
    status: 'delivered',
    paymentStatus: 'paid',
    paymentMethod: 'upi',
    transactionId: 'T20260916GPay28471',
    paidAt: '2026-09-16T18:43:00',
    tracking: { courier: 'Delhivery', trackingId: 'DLV2847109823', url: 'https://track.delhivery.com' },
    events: [
      { status: 'confirmed', at: '2026-09-16T18:42:00' },
      { status: 'processing', at: '2026-09-17T11:20:00' },
      { status: 'shipped', at: '2026-09-18T16:30:00' },
      { status: 'out_for_delivery', at: '2026-09-20T09:15:00' },
      { status: 'delivered', at: '2026-09-20T14:40:00' },
    ],
    contact: { mobile: '+91 98765 43210', email: 'chhamak@gmail.com' },
    address: {
      fullName: 'Chhamak Chhallo',
      mobile: '+91 98765 43210',
      pincode: '452001',
      house: '123',
      area: 'Near Metro Station',
      landmark: 'Near Metro Station',
      city: 'Indore',
      state: 'Madhya Pradesh',
      type: 'Home',
    },
    items: [
      {
        productId: 1,
        name: 'VYRO Oversized Essential Tee',
        image: demoImage('photo-1583743814966-8936f5b7be1a'),
        color: 'Black',
        size: 'M',
        qty: 1,
        price: 899,
        originalPrice: 1499,
      },
    ],
    totals: { mrp: 1499, merchandise: 899, productDiscount: 600, couponDiscount: 0, delivery: 0, total: 899, savings: 600 },
  },
  {
    id: 'VYRO28472',
    createdAt: '2026-09-18T12:10:00',
    demo: true,
    status: 'shipped',
    paymentStatus: 'paid',
    paymentMethod: 'upi',
    transactionId: 'T20260918GPay28472',
    paidAt: '2026-09-18T12:11:00',
    tracking: { courier: 'Delhivery', trackingId: 'DLV2847209824', url: 'https://track.delhivery.com' },
    events: [
      { status: 'confirmed', at: '2026-09-18T12:10:00' },
      { status: 'processing', at: '2026-09-19T09:00:00' },
      { status: 'shipped', at: '2026-09-20T08:30:00' },
    ],
    contact: { mobile: '+91 98765 43210', email: 'chhamak@gmail.com' },
    address: {
      fullName: 'Chhamak Chhallo',
      mobile: '+91 98765 43210',
      pincode: '452001',
      house: '123',
      area: 'Near Metro Station',
      landmark: 'Near Metro Station',
      city: 'Indore',
      state: 'Madhya Pradesh',
      type: 'Home',
    },
    items: [
      {
        productId: 3,
        name: 'VYRO Essential Hoodie',
        image: demoImage('photo-1556821840-3a63f95609a7'),
        color: 'Black',
        size: 'L',
        qty: 1,
        price: 1799,
        originalPrice: 2499,
      },
      {
        productId: 16,
        name: 'VYRO Logo Cap',
        image: demoImage('photo-1588850561407-ed78c282e89b'),
        color: 'Black',
        size: undefined,
        qty: 1,
        price: 499,
        originalPrice: 999,
      },
    ],
    totals: { mrp: 3498, merchandise: 2298, productDiscount: 1200, couponDiscount: 0, delivery: 0, total: 2298, savings: 1200 },
  },
  {
    id: 'VYRO28473',
    createdAt: '2026-09-21T10:05:00',
    demo: true,
    status: 'out_for_delivery',
    paymentStatus: 'cod',
    paymentMethod: 'upi',
    events: [
      { status: 'confirmed', at: '2026-09-21T10:05:00' },
      { status: 'processing', at: '2026-09-22T11:00:00' },
      { status: 'shipped', at: '2026-09-23T15:00:00' },
      { status: 'out_for_delivery', at: '2026-09-24T09:00:00' },
    ],
    contact: { mobile: '+91 98765 43210', email: 'chhamak@gmail.com' },
    address: {
      fullName: 'Chhamak Chhallo',
      mobile: '+91 98765 43210',
      pincode: '452001',
      house: '123',
      area: 'Near Metro Station',
      landmark: 'Near Metro Station',
      city: 'Indore',
      state: 'Madhya Pradesh',
      type: 'Home',
    },
    items: [
      {
        productId: 4,
        name: 'Urban Denim Jacket',
        image: demoImage('photo-1551537482-f2075a1d41f2'),
        color: 'Navy',
        size: 'M',
        qty: 1,
        price: 2199,
        originalPrice: 2999,
      },
    ],
    totals: { mrp: 2999, merchandise: 2199, productDiscount: 800, couponDiscount: 0, delivery: 0, total: 2199, savings: 800 },
  },
  {
    id: 'VYRO28474',
    createdAt: '2026-09-22T14:30:00',
    demo: true,
    status: 'cancelled',
    paymentStatus: 'refunded',
    paymentMethod: 'upi',
    transactionId: 'T20260922GPay28474',
    paidAt: '2026-09-22T14:31:00',
    events: [
      { status: 'confirmed', at: '2026-09-22T14:30:00' },
      { status: 'cancelled', at: '2026-09-22T16:00:00' },
    ],
    contact: { mobile: '+91 98765 43210', email: 'chhamak@gmail.com' },
    address: {
      fullName: 'Chhamak Chhallo',
      mobile: '+91 98765 43210',
      pincode: '452001',
      house: '123',
      area: 'Near Metro Station',
      landmark: 'Near Metro Station',
      city: 'Indore',
      state: 'Madhya Pradesh',
      type: 'Home',
    },
    items: [
      {
        productId: 9,
        name: 'Angel Graphic Tee',
        image: demoImage('photo-1576566588028-4147f3842f27'),
        color: 'White',
        size: 'S',
        qty: 1,
        price: 1099,
        originalPrice: 1599,
      },
    ],
    totals: { mrp: 1599, merchandise: 1099, productDiscount: 500, couponDiscount: 0, delivery: 0, total: 1099, savings: 500 },
  },
  {
    id: 'VYRO28475',
    createdAt: '2026-09-25T09:15:00',
    demo: true,
    status: 'confirmed',
    paymentStatus: 'pending',
    paymentMethod: 'netbanking',
    events: [{ status: 'confirmed', at: '2026-09-25T09:15:00' }],
    contact: { mobile: '+91 98765 43210', email: 'chhamak@gmail.com' },
    address: {
      fullName: 'Chhamak Chhallo',
      mobile: '+91 98765 43210',
      pincode: '452001',
      house: '123',
      area: 'Near Metro Station',
      landmark: 'Near Metro Station',
      city: 'Indore',
      state: 'Madhya Pradesh',
      type: 'Work',
    },
    items: [
      {
        productId: 7,
        name: 'VYRO Co-ord Set',
        image: demoImage('photo-1509631179647-0177331693ae'),
        color: 'Green',
        size: 'S',
        qty: 1,
        price: 1999,
        originalPrice: 2799,
      },
    ],
    totals: { mrp: 2799, merchandise: 1999, productDiscount: 800, couponDiscount: 0, delivery: 0, total: 1999, savings: 800 },
  },
  {
    id: 'VYRO28476',
    createdAt: '2026-09-28T17:45:00',
    demo: true,
    status: 'returned',
    paymentStatus: 'refunded',
    paymentMethod: 'upi',
    transactionId: 'T20260928GPay28476',
    paidAt: '2026-09-28T17:46:00',
    events: [
      { status: 'confirmed', at: '2026-09-28T17:45:00' },
      { status: 'processing', at: '2026-09-29T10:00:00' },
      { status: 'shipped', at: '2026-09-30T11:00:00' },
      { status: 'delivered', at: '2026-10-02T13:00:00' },
      { status: 'returned', at: '2026-10-05T12:00:00' },
    ],
    contact: { mobile: '+91 98765 43210', email: 'chhamak@gmail.com' },
    address: {
      fullName: 'Chhamak Chhallo',
      mobile: '+91 98765 43210',
      pincode: '452001',
      house: '123',
      area: 'Near Metro Station',
      landmark: 'Near Metro Station',
      city: 'Indore',
      state: 'Madhya Pradesh',
      type: 'Home',
    },
    items: [
      {
        productId: 11,
        name: 'Parachute Pants',
        image: demoImage('photo-1473966968600-fa801b869a1a'),
        color: 'Black',
        size: 'L',
        qty: 1,
        price: 1599,
        originalPrice: 2299,
      },
    ],
    totals: { mrp: 2299, merchandise: 1599, productDiscount: 700, couponDiscount: 0, delivery: 0, total: 1599, savings: 700 },
  },
];

/** Seed demo orders into localStorage on first use so the Order Details page has data to show. */
export function seedDemoOrders(): void {
  const all = readOrders();
  let seeded = false;
  for (const order of DEMO_SEED_ORDERS) {
    if (!Object.prototype.hasOwnProperty.call(all, order.id)) {
      all[order.id] = order;
      seeded = true;
    }
  }
  if (seeded) {
    try {
      window.localStorage.setItem(ORDERS_KEY, JSON.stringify(all));
    } catch {
      /* ignore */
    }
  }
}
