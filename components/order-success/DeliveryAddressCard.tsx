import { Mail, Phone } from 'lucide-react';
import type { DemoOrder } from '@/lib/orders';

// The order record has no country field; checkout only serves Indian addresses.
const COUNTRY = 'India';

export default function DeliveryAddressCard({ order }: { order: DemoOrder }) {
  const { address, contact } = order;

  return (
    <section className='os-card' aria-labelledby='os-address-title'>
      <div className='os-card-head'>
        <h2 id='os-address-title'>Delivery Address</h2>
        <span className='os-tag'>{address.type}</span>
      </div>

      <address className='os-address'>
        <strong>{address.fullName}</strong>
        <span>{address.mobile}</span>
        <span>{address.house}</span>
        <span>{address.area}</span>
        {address.landmark && <span>Landmark: {address.landmark}</span>}
        <span>{address.city}</span>
        <span>{address.state}</span>
        <span>PIN {address.pincode}</span>
        <span>{COUNTRY}</span>
      </address>

      <div className='os-divider' />

      <h3>Contact Information</h3>
      <ul className='os-contact'>
        <li>
          <Phone size={16} aria-hidden /> <span className='sr-only'>Phone: </span>{contact.mobile}
        </li>
        {contact.email && (
          <li>
            <Mail size={16} aria-hidden /> <span className='sr-only'>Email: </span>{contact.email}
          </li>
        )}
      </ul>
    </section>
  );
}
