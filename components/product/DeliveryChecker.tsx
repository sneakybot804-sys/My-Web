'use client';

import { useId, useState } from 'react';
import { AlertCircle, CheckCircle2, Truck, XCircle } from 'lucide-react';

type Result = { kind: 'idle' } | { kind: 'invalid' } | { kind: 'ok'; pin: string } | { kind: 'no'; pin: string };

/**
 * Frontend demo only. It never contacts a courier.
 * Demo rule: PIN codes starting with 9 are treated as not serviceable so both states can be seen.
 */
export default function DeliveryChecker() {
  const inputId = useId();
  const [pin, setPin] = useState('');
  const [result, setResult] = useState<Result>({ kind: 'idle' });

  const check = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[1-9]\d{5}$/.test(pin)) {
      setResult({ kind: 'invalid' });
      return;
    }
    setResult(pin.startsWith('9') ? { kind: 'no', pin } : { kind: 'ok', pin });
  };

  return (
    <section className='delivery' aria-labelledby={`${inputId}-title`}>
      <h2 id={`${inputId}-title`} className='delivery-title'>
        <Truck size={18} aria-hidden /> Check Delivery
      </h2>

      <form className='delivery-form' onSubmit={check} noValidate>
        <label htmlFor={inputId} className='sr-only'>Enter PIN Code</label>
        <input
          id={inputId}
          inputMode='numeric'
          autoComplete='postal-code'
          maxLength={6}
          placeholder='Enter PIN Code'
          value={pin}
          aria-invalid={result.kind === 'invalid'}
          onChange={(e) => {
            setPin(e.target.value.replace(/\D/g, '').slice(0, 6));
            if (result.kind !== 'idle') setResult({ kind: 'idle' });
          }}
        />
        <button type='submit' className='btn btn-dark'>CHECK</button>
      </form>

      <div aria-live='polite'>
        {result.kind === 'invalid' && (
          <p className='field-error'>
            <AlertCircle size={14} aria-hidden /> Enter a valid 6-digit PIN code (it cannot start with 0).
          </p>
        )}
        {result.kind === 'ok' && (
          <ul className='delivery-result'>
            <li><CheckCircle2 size={15} aria-hidden /> Delivery available to {result.pin}</li>
            <li><CheckCircle2 size={15} aria-hidden /> Estimated delivery: 3–5 days</li>
            <li><CheckCircle2 size={15} aria-hidden /> Cash on Delivery available</li>
            <li className='muted demo-note'>Demo result. This is not a live courier check.</li>
          </ul>
        )}
        {result.kind === 'no' && (
          <ul className='delivery-result'>
            <li className='is-bad'><XCircle size={15} aria-hidden /> Delivery is not available to {result.pin}</li>
            <li className='muted demo-note'>Demo rule: PIN codes starting with 9 are treated as not serviceable. This is not a live courier check.</li>
          </ul>
        )}
      </div>
    </section>
  );
}
