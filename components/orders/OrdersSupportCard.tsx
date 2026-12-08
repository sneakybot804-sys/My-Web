'use client';

import { Headset } from 'lucide-react';

export default function OrdersSupportCard({ onContact }: { onContact: () => void }) {
  return (
    <section className='or-support' aria-labelledby='or-support-title'>
      <span className='or-support-icon' aria-hidden><Headset size={26} /></span>
      <div>
        <h2 id='or-support-title'>Need help with your orders?</h2>
        <p className='muted'>Have questions about your order, return or refund? We&apos;re here to help.</p>
      </div>
      <button type='button' className='btn btn-outline or-support-btn' onClick={onContact}>Contact Support &rarr;</button>
    </section>
  );
}
