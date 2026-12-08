'use client';

import { useId, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, Search } from 'lucide-react';
import { MOBILE_RE, digitsOnly } from '@/lib/checkoutValidation';
import { getOrder } from '@/lib/orders';

interface Errors {
  orderId?: string;
  mobile?: string;
  form?: string;
}

interface OrderLookupFormProps {
  initialId?: string;
  /** Set when a link pointed at an order that is not stored on this device. */
  notFoundId?: string;
}

export default function OrderLookupForm({ initialId, notFoundId }: OrderLookupFormProps) {
  const router = useRouter();
  const id = useId();
  const [orderId, setOrderId] = useState(initialId ?? '');
  const [mobile, setMobile] = useState('');
  const [errors, setErrors] = useState<Errors>({});

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Errors = {};
    const cleanId = orderId.trim().toUpperCase();
    if (!cleanId) next.orderId = 'Enter your order number.';
    if (!MOBILE_RE.test(mobile)) next.mobile = 'Enter the 10-digit mobile number used for the order.';
    if (next.orderId || next.mobile) {
      setErrors(next);
      return;
    }

    // The mobile number is the verification detail. A mismatch gives the same message as an unknown id,
    // so this form never reveals whether an order number exists.
    const order = getOrder(cleanId);
    const verified = order && (order.contact.mobile === mobile || order.address.mobile === mobile);
    if (!order || !verified) {
      setErrors({ form: 'We could not find an order matching these details on this device.' });
      return;
    }
    router.push(`/track-order?orderId=${encodeURIComponent(order.id)}`);
  };

  return (
    <section className='tr-card tr-lookup' aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>Find your order</h2>
      <p className='muted'>Enter your order number and the mobile number used at checkout.</p>

      {notFoundId && (
        <p className='tr-note' role='status'>
          <AlertCircle size={15} aria-hidden /> No order with the number &quot;{notFoundId}&quot; is saved on this device. Demo orders are only stored in the browser where they were placed.
        </p>
      )}

      <form onSubmit={submit} noValidate className='tr-lookup-form'>
        <div className='tr-field'>
          <label htmlFor={`${id}-order`}>Order number</label>
          <input id={`${id}-order`} value={orderId} placeholder='e.g. VYR-XXXX-XXXX' autoComplete='off' aria-invalid={!!errors.orderId} onChange={(e) => setOrderId(e.target.value)} />
          {errors.orderId && <p className='co-error' role='alert'><AlertCircle size={13} aria-hidden /> {errors.orderId}</p>}
        </div>

        <div className='tr-field'>
          <label htmlFor={`${id}-mobile`}>Mobile number</label>
          <input id={`${id}-mobile`} type='tel' inputMode='numeric' maxLength={10} value={mobile} placeholder='10-digit mobile number' autoComplete='tel-national' aria-invalid={!!errors.mobile} onChange={(e) => setMobile(digitsOnly(e.target.value, 10))} />
          {errors.mobile && <p className='co-error' role='alert'><AlertCircle size={13} aria-hidden /> {errors.mobile}</p>}
        </div>

        {errors.form && <p className='co-error' role='alert'><AlertCircle size={13} aria-hidden /> {errors.form}</p>}

        <button type='submit' className='btn btn-dark tr-lookup-btn'>
          <Search size={16} aria-hidden /> TRACK ORDER
        </button>
      </form>
    </section>
  );
}
