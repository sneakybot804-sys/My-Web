'use client';

import { useState } from 'react';
import { AlertCircle, CheckCircle2, ChevronDown, Ticket } from 'lucide-react';
import { DEMO_COUPONS, findCoupon, type Coupon } from '@/data/coupons';
import { formatPrice } from '@/data/products';
import { evaluateCoupon, type PricedLine } from '@/lib/pricing';

interface CouponFormProps {
  applied: Coupon | null;
  /** Set when the applied coupon stopped qualifying (e.g. after a quantity change). */
  issue?: string;
  discount: number;
  lines: PricedLine[];
  onApply: (coupon: Coupon) => void;
  onRemove: () => void;
}

export default function CouponForm({ applied, issue, discount, lines, onApply, onRemove }: CouponFormProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const apply = (e: React.FormEvent) => {
    e.preventDefault();
    const code = input.trim().toUpperCase();
    if (!code) return setMessage({ ok: false, text: 'Enter a coupon code.' });
    const coupon = findCoupon(code);
    if (!coupon) return setMessage({ ok: false, text: `"${code}" is not a valid coupon code.` });
    if (applied?.code === coupon.code) return setMessage({ ok: false, text: `${coupon.code} is already applied.` });
    const result = evaluateCoupon(coupon, lines);
    if (!result.ok) return setMessage({ ok: false, text: result.reason });
    onApply(coupon);
    setInput('');
    setMessage({ ok: true, text: `${coupon.code} applied. You save ${formatPrice(result.discount)}.` });
  };

  return (
    <div className='co-coupon'>
      <button type='button' className='co-coupon-head' aria-expanded={open} aria-controls='co-coupon-body' onClick={() => setOpen((v) => !v)}>
        <span><Ticket size={18} aria-hidden /> Apply Coupon Code</span>
        <ChevronDown size={18} aria-hidden className={open ? 'is-open' : ''} />
      </button>

      {open && (
        <div id='co-coupon-body' className='co-coupon-body'>
          {applied && (
            <div className='co-applied'>
              <div>
                <strong>{applied.code}</strong> <span className='muted'>{applied.label}</span>
                <p className='muted'>{issue ?? `You save ${formatPrice(discount)}`}</p>
              </div>
              <button type='button' className='co-link' onClick={() => { onRemove(); setMessage(null); }}>Remove</button>
            </div>
          )}

          <form className='co-coupon-form' onSubmit={apply} noValidate>
            <label htmlFor='co-coupon-input' className='sr-only'>Coupon code</label>
            <input
              id='co-coupon-input'
              value={input}
              placeholder='Enter coupon code'
              autoCapitalize='characters'
              autoComplete='off'
              onChange={(e) => { setInput(e.target.value); setMessage(null); }}
            />
            <button type='submit' className='btn btn-dark'>APPLY</button>
          </form>

          <div aria-live='polite'>
            {message && (
              <p className={message.ok ? 'co-ok' : 'co-error'}>
                {message.ok ? <CheckCircle2 size={14} aria-hidden /> : <AlertCircle size={14} aria-hidden />} {message.text}
              </p>
            )}
          </div>

          <p className='muted co-demo-note'>Demo codes only: {DEMO_COUPONS.map((c) => c.code).join(', ')}. No coupon service is connected.</p>
        </div>
      )}
    </div>
  );
}
