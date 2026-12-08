'use client';

import { MapPin } from 'lucide-react';
import type { DemoOrder } from '@/lib/orders';
import { STATUS_LABEL, canChangeAddress, currentStatus } from '@/lib/tracking';
import type { SupportTopic } from './SupportModal';

// The order record has no country field; checkout only serves Indian addresses.
const COUNTRY = 'India';

interface DeliveryAddressCardProps {
  order: DemoOrder;
  onSupport: (topic: SupportTopic) => void;
}

export default function DeliveryAddressCard({ order, onSupport }: DeliveryAddressCardProps) {
  const { address } = order;
  const status = currentStatus(order);
  const editable = canChangeAddress(status);

  return (
    <section className='tr-card' aria-labelledby='tr-address-title'>
      <h2 id='tr-address-title'>
        <MapPin size={18} aria-hidden /> Delivery Address
      </h2>

      <address className='tr-address'>
        <strong>{address.fullName}</strong>
        <span>{address.house}</span>
        <span>{address.area}</span>
        {address.landmark && <span>Landmark: {address.landmark}</span>}
        <span>{address.city}, {address.state}</span>
        <span>PIN {address.pincode}</span>
        <span>{COUNTRY}</span>
        <span>Phone: {address.mobile}</span>
      </address>

      <button type='button' className='btn btn-outline tr-card-btn' onClick={() => onSupport('address')}>
        CHANGE ADDRESS
      </button>
      <p className='muted tr-note-text'>
        {editable
          ? 'Editing an address yourself is not available in this demo. Send a request instead.'
          : `This order is ${STATUS_LABEL[status]}, so the address can no longer be changed.`}
      </p>
    </section>
  );
}
