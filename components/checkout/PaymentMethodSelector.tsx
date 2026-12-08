'use client';

import { CreditCard, Landmark, Smartphone, Wallet, type LucideIcon } from 'lucide-react';
import type { PaymentMethod } from '@/lib/checkoutValidation';

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  upi: 'UPI',
  card: 'CARD',
  netbanking: 'NET BANKING',
  wallet: 'WALLET',
};

const METHODS: Array<{ value: PaymentMethod; icon: LucideIcon; title: string; text: string; tags?: string[] }> = [
  { value: 'upi', icon: Smartphone, title: 'UPI (Recommended)', text: 'Pay with any UPI app (PhonePe, GPay, Paytm, etc.)', tags: ['PhonePe', 'GPay', 'Paytm'] },
  { value: 'card', icon: CreditCard, title: 'Credit / Debit Card', text: 'Visa, Mastercard, RuPay & more' },
  { value: 'netbanking', icon: Landmark, title: 'Net Banking', text: 'All major banks supported' },
  { value: 'wallet', icon: Wallet, title: 'Wallets', text: 'Paytm, Amazon Pay, etc.' },
];

export default function PaymentMethodSelector({ value, onChange }: { value: PaymentMethod; onChange: (v: PaymentMethod) => void }) {
  return (
    <section className='co-card' aria-labelledby='co-pay-title'>
      <h2 id='co-pay-title'>Select Payment Method</h2>
      <p className='co-sub'>All transactions are secure and encrypted.</p>
      <p className='co-demo'>Demo checkout: no real payment is processed and no card or UPI details are collected.</p>

      <div className='co-methods' role='radiogroup' aria-label='Payment method'>
        {METHODS.map(({ value: method, icon: Icon, title, text, tags }) => (
          <label key={method} className={`co-method${value === method ? ' is-selected' : ''}`}>
            <input type='radio' name='payment' value={method} checked={value === method} onChange={() => onChange(method)} />
            <span className='co-radio' aria-hidden />
            <span className='co-method-icon'>
              <Icon size={22} aria-hidden />
            </span>
            <span className='co-method-text'>
              <strong>{title}</strong>
              <small>{text}</small>
            </span>
            {tags && (
              <span className='co-tags' aria-hidden>
                {tags.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </span>
            )}
          </label>
        ))}
      </div>
    </section>
  );
}
