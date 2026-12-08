import { MapPin } from 'lucide-react';
import type { DemoOrder } from '@/lib/orders';

const COUNTRY = 'India';

export default function OrderAddressCard({ order }: { order: DemoOrder }) {
  const { address } = order;
  return (
    <section className="od-card" aria-labelledby="od-address-title">
      <h2 id="od-address-title"><MapPin size={18} aria-hidden /> Delivery Address</h2>

      <address className="od-address">
        <strong>{address.fullName}</strong>
        <span>Phone: {address.mobile}</span>
        <span>{address.house}</span>
        <span>{address.area}</span>
        {address.landmark && <span>Landmark: {address.landmark}</span>}
        <span>{address.city}</span>
        <span>{address.state}</span>
        <span>PIN {address.pincode}</span>
        <span>{COUNTRY}</span>
      </address>

      <p className="muted od-note">
        This is the address saved with this order. Changing your saved addresses later only affects future orders, and this demo cannot edit the address of an existing order.
      </p>
    </section>
  );
}