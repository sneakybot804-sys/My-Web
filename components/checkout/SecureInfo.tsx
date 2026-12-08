import { ShieldCheck } from 'lucide-react';

// Informational placeholders only. No certification or compliance is claimed.
const LABELS = ['PCI DSS', 'Verified by Visa', 'Mastercard SecureCode', 'RuPay Secure', 'UPI'];

export default function SecureInfo() {
  return (
    <section className='co-card co-secure-card' aria-labelledby='co-secure-info-title'>
      <div className='co-secure-top'>
        <ShieldCheck size={26} aria-hidden />
        <div>
          <h2 id='co-secure-info-title'>100% Secure Checkout</h2>
          <p className='muted'>We only use your details to process and deliver your order. This is a demo checkout, so no payment is taken.</p>
        </div>
      </div>
      <ul className='co-badges' aria-label='Payment network labels (informational placeholders)'>
        {LABELS.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ul>
      <p className='muted co-demo-note'>Labels are illustrative placeholders, not proof of certification.</p>
    </section>
  );
}
