/**
 * Payment method demo data store.
 *
 * Security notes:
 * - Raw card numbers, CVV and sensitive auth details are NEVER persisted.
 * - Only payment-method metadata (network, masked number/ID, expiry, default flag) is saved to localStorage.
 * - This demo does not connect to a real payment gateway; all flows are clearly demo flows.
 */
export type PaymentType = 'upi' | 'card' | 'netbanking' | 'wallet';

export interface PaymentMethod {
  id: string;
  type: PaymentType;
  label: string;                 // e.g. "UPI", "HDFC Bank Credit Card"
  subLabel?: string;             // masked number / UPI ID / email / mobile
  description?: string;          // helper text shown below subLabel
  network?: 'visa' | 'mastercard' | 'rupay' | 'amex' | 'discover'; // card network for icon
  expiry?: string;               // MM / YY for cards
  isDefault: boolean;
  // Metadata only — never raw card numbers, CVV, or credentials.
  createdAt: string;
}

const PAYMENTS_KEY = 'vyro:payments:v1';

export const newPaymentId = (): string => `pm-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

export function loadPaymentMethods(): PaymentMethod[] {
  try {
    const raw = window.localStorage.getItem(PAYMENTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PaymentMethod[];
      if (Array.isArray(parsed)) return parsed.map(migrate);
    }
  } catch {
    /* corrupted storage — fall back to seed */
  }
  return seedPayments();
}

/** Seed demo payment methods. Marked as demo so we never confuse them with real credentials. */
const seedPayments = (): PaymentMethod[] => [
  {
    id: newPaymentId(),
    type: 'upi',
    label: 'UPI',
    subLabel: 'chhamak@okaxis',
    description: 'Pay instantly using UPI',
    isDefault: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: newPaymentId(),
    type: 'card',
    label: 'HDFC Bank Credit Card',
    subLabel: '•••• •••• •••• 4821',
    description: 'Expires 08/29',
    network: 'mastercard',
    expiry: '08/29',
    isDefault: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: newPaymentId(),
    type: 'card',
    label: 'SBI Debit Card',
    subLabel: '•••• •••• •••• 7189',
    description: 'Expires 11/27',
    network: 'visa',
    expiry: '11/27',
    isDefault: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: newPaymentId(),
    type: 'netbanking',
    label: 'ICICI Net Banking',
    subLabel: 'chhamak@gmail.com',
    description: 'Pay using your bank account',
    isDefault: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: newPaymentId(),
    type: 'wallet',
    label: 'PhonePe Wallet',
    subLabel: '+91 98765 43210',
    description: 'Wallet balance will be used at checkout',
    isDefault: false,
    createdAt: new Date().toISOString(),
  },
];

/** Normalise legacy records so newly added fields are always present. */
function migrate(m: PaymentMethod): PaymentMethod {
  return {
    id: m.id,
    type: m.type,
    label: m.label,
    subLabel: m.subLabel,
    description: m.description,
    network: m.network,
    expiry: m.expiry,
    isDefault: !!m.isDefault,
    createdAt: m.createdAt || new Date().toISOString(),
  };
}

export function savePaymentMethods(list: PaymentMethod[]): boolean {
  try {
    window.localStorage.setItem(PAYMENTS_KEY, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}

export function addPaymentMethod(method: Omit<PaymentMethod, 'id'>): boolean {
  const list = loadPaymentMethods();
  const next: PaymentMethod = { ...method, id: newPaymentId(), createdAt: new Date().toISOString() };
  const updated = next.isDefault ? setDefault(list, next.id).map((m) => (m.id === next.id ? next : m)) : [...list, next];
  return savePaymentMethods(updated);
}

export function updatePaymentMethod(id: string, changes: Partial<PaymentMethod>): boolean {
  const list = loadPaymentMethods();
  const idx = list.findIndex((m) => m.id === id);
  if (idx === -1) return false;
  const next = { ...list[idx], ...changes };
  const updated = next.isDefault ? setDefault(list, next.id).map((m) => (m.id === id ? next : m)) : list.map((m) => (m.id === id ? next : m));
  return savePaymentMethods(updated);
}

export function deletePaymentMethod(id: string): boolean {
  const list = loadPaymentMethods();
  const next = list.filter((m) => m.id !== id);
  // If we deleted the default, promote another to default.
  if (next.length > 0 && !next.some((m) => m.isDefault)) {
    next[0].isDefault = true;
  }
  return savePaymentMethods(next);
}

export function setDefault(list: PaymentMethod[], defaultId: string): PaymentMethod[] {
  return list.map((m) => ({ ...m, isDefault: m.id === defaultId }));
}
