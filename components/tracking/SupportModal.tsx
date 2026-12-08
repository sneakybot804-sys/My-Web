'use client';

import { useId, useState } from 'react';
import { AlertCircle, Info } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import type { DemoOrder } from '@/lib/orders';
import { STATUS_LABEL, canCancel, canChangeAddress, canReturn, currentStatus } from '@/lib/tracking';

export type SupportTopic = 'where' | 'cancel' | 'wrong' | 'return' | 'address' | 'general';

export const TOPIC_LABEL: Record<SupportTopic, string> = {
  where: 'Where is my order?',
  cancel: 'I want to cancel my order',
  wrong: 'I received a wrong item',
  return: 'I want to return my order',
  address: 'I want to change my delivery address',
  general: 'Contact support',
};

interface Advisory {
  text: string;
  /** When true the request does not fit the order's current status, so the form is disabled. */
  blocked: boolean;
}

function advisoryFor(topic: SupportTopic, order: DemoOrder): Advisory | null {
  const status = currentStatus(order);
  const label = STATUS_LABEL[status];
  switch (topic) {
    case 'where':
      return { text: `Current status: ${label}. Live courier tracking is not connected in this demo.`, blocked: false };
    case 'cancel':
      if (canCancel(status)) {
        return { text: 'This order has not shipped yet, so a cancellation request can be sent. Nothing is cancelled or refunded automatically.', blocked: false };
      }
      return {
        text: status === 'cancelled' ? 'This order is already cancelled.' : `This order is already ${label}, so it can no longer be cancelled. After delivery you can ask for a return.`,
        blocked: true,
      };
    case 'return':
      return canReturn(status)
        ? { text: 'You can request a return within the return window (draft policy: 7 days from delivery). Nothing is returned or refunded automatically.', blocked: false }
        : { text: 'Returns can be requested after the order is delivered.', blocked: true };
    case 'wrong':
      return canReturn(status)
        ? { text: 'Tell us what you received and what you ordered. We will review the request.', blocked: false }
        : { text: 'You can report a wrong item after the order is delivered.', blocked: true };
    case 'address':
      return canChangeAddress(status)
        ? { text: 'Address changes may be possible only before the order ships. Tell us the corrected address.', blocked: false }
        : { text: `This order is ${label}, so the address can no longer be changed.`, blocked: true };
    default:
      return null;
  }
}

interface SupportModalProps {
  topic: SupportTopic;
  order: DemoOrder;
  onClose: () => void;
}

export default function SupportModal({ topic, order, onClose }: SupportModalProps) {
  const id = useId();
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const advisory = advisoryFor(topic, order);
  const blocked = advisory?.blocked ?? false;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (blocked) return;
    if (message.trim().length < 10) {
      setError('Please write at least 10 characters.');
      return;
    }
    setError(null);
    setSent(true);
  };

  return (
    <Modal open onClose={onClose} title={`Support request (demo)`}>
      {sent ? (
        <div className='tr-support'>
          <p><strong>{TOPIC_LABEL[topic]}</strong></p>
          <p className='tr-note'>
            <Info size={15} aria-hidden /> This demo form is not connected to a live support system, so nothing was sent to VYRO. Nobody will reply to this request.
          </p>
          <button type='button' className='btn btn-dark btn-block' onClick={onClose}>CLOSE</button>
        </div>
      ) : (
        <form className='tr-support' onSubmit={submit} noValidate>
          <p className='tr-support-topic'>{TOPIC_LABEL[topic]}</p>
          <dl className='tr-support-meta'>
            <div><dt>Order ID</dt><dd>{order.id}</dd></div>
            <div><dt>Contact number</dt><dd>{order.contact.mobile}</dd></div>
          </dl>

          {advisory && (
            <p className={blocked ? 'co-error tr-advisory' : 'tr-note'} role='status'>
              {blocked ? <AlertCircle size={15} aria-hidden /> : <Info size={15} aria-hidden />} {advisory.text}
            </p>
          )}

          <div className='tr-field'>
            <label htmlFor={`${id}-message`}>Tell us more</label>
            <textarea id={`${id}-message`} rows={4} value={message} maxLength={600} disabled={blocked} aria-invalid={!!error} onChange={(e) => setMessage(e.target.value)} />
            {error && <p className='co-error' role='alert'><AlertCircle size={13} aria-hidden /> {error}</p>}
          </div>

          <p className='muted tr-modal-note'>Demo only: this form is not connected to a live support system.</p>
          <button type='submit' className='btn btn-dark btn-block' disabled={blocked}>SEND REQUEST</button>
        </form>
      )}
    </Modal>
  );
}
