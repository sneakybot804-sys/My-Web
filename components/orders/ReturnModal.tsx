'use client';

import { useId, useState } from 'react';
import { AlertCircle, Info } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import type { DemoOrder } from '@/lib/orders';
import { RETURN_REASONS, RETURN_WINDOW_DAYS } from '@/lib/returns';

interface Errors {
  item?: string;
  reason?: string;
  preference?: string;
}

export default function ReturnModal({ order, onClose }: { order: DemoOrder; onClose: () => void }) {
  const id = useId();
  const [itemKey, setItemKey] = useState(order.items.length === 1 ? '0' : '');
  const [qty, setQty] = useState(1);
  const [reason, setReason] = useState('');
  const [preference, setPreference] = useState<'return' | 'exchange' | ''>('');
  const [comment, setComment] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);

  const item = itemKey === '' ? undefined : order.items[Number(itemKey)];
  const maxQty = item?.qty ?? 1;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Errors = {};
    if (!item) next.item = 'Choose the item.';
    if (!reason) next.reason = 'Choose a reason.';
    if (!preference) next.preference = 'Choose return or exchange.';
    setErrors(next);
    if (Object.keys(next).length === 0) setSent(true);
  };

  const error = (text?: string) => (text ? <p className='co-error' role='alert'><AlertCircle size={13} aria-hidden /> {text}</p> : null);

  return (
    <Modal open onClose={onClose} title='Return / Exchange'>
      {sent ? (
        <div className='or-return'>
          <p className='or-demo-note'>
            <Info size={15} aria-hidden /> This demo form is not connected to a returns system, so nothing was submitted and nothing was approved or refunded.
          </p>
          <button type='button' className='btn btn-dark btn-block' onClick={onClose}>CLOSE</button>
        </div>
      ) : (
        <form className='or-return' onSubmit={submit} noValidate>
          <p className='muted'>Order #{order.id}. Draft policy: returns within {RETURN_WINDOW_DAYS} days of delivery. Demo only, nothing is sent.</p>

          <div className='ac-field'>
            <label htmlFor={`${id}-item`}>Item</label>
            <select id={`${id}-item`} value={itemKey} aria-invalid={!!errors.item} onChange={(e) => { setItemKey(e.target.value); setQty(1); }}>
              <option value=''>Select item</option>
              {order.items.map((i, idx) => (
                <option key={`${i.productId}-${i.color}-${i.size ?? 'none'}`} value={String(idx)}>{i.name} ({i.color}{i.size ? `, ${i.size}` : ''})</option>
              ))}
            </select>
            {error(errors.item)}
          </div>

          <div className='ac-field'>
            <label htmlFor={`${id}-qty`}>Quantity</label>
            <select id={`${id}-qty`} value={qty} disabled={!item} onChange={(e) => setQty(Number(e.target.value))}>
              {Array.from({ length: maxQty }, (_, n) => n + 1).map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>

          <div className='ac-field'>
            <label htmlFor={`${id}-reason`}>Reason</label>
            <select id={`${id}-reason`} value={reason} aria-invalid={!!errors.reason} onChange={(e) => setReason(e.target.value)}>
              <option value=''>Select a reason</option>
              {RETURN_REASONS.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
            {error(errors.reason)}
          </div>

          <fieldset className='ac-types'>
            <legend>Preference</legend>
            <div role='radiogroup' aria-label='Return or exchange'>
              {(['return', 'exchange'] as const).map((p) => (
                <label key={p} className={`ac-type${preference === p ? ' is-selected' : ''}`}>
                  <input type='radio' name={`${id}-pref`} value={p} checked={preference === p} onChange={() => setPreference(p)} />
                  {p === 'return' ? 'Return' : 'Exchange'}
                </label>
              ))}
            </div>
            {error(errors.preference)}
          </fieldset>

          <div className='ac-field'>
            <label htmlFor={`${id}-comment`}>Comments (optional)</label>
            <textarea id={`${id}-comment`} rows={3} value={comment} maxLength={500} onChange={(e) => setComment(e.target.value)} />
          </div>

          <div className='ac-dialog-actions'>
            <button type='button' className='btn btn-outline' onClick={onClose}>CANCEL</button>
            <button type='submit' className='btn btn-dark'>SUBMIT REQUEST</button>
          </div>
        </form>
      )}
    </Modal>
  );
}
