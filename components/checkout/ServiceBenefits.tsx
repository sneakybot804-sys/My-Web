import Link from 'next/link';
import { MapPin, Package, ShieldCheck, Truck } from 'lucide-react';
import { FREE_SHIPPING_MIN } from '@/lib/pricing';
import { formatPrice } from '@/data/products';

export default function ServiceBenefits() {
  return (
    <ul className='co-benefits'>
      <li>
        <Truck size={20} aria-hidden />
        <div>
          <strong>Free Delivery</strong>
          <span>On orders of {formatPrice(FREE_SHIPPING_MIN)} or more</span>
        </div>
      </li>
      <li>
        <Package size={20} aria-hidden />
        <div>
          <strong>Easy Returns</strong>
          <span>7-day hassle-free returns</span>
        </div>
      </li>
      <li>
        <ShieldCheck size={20} aria-hidden />
        <div>
          <strong>Secure Payments</strong>
          <span>Encrypted payment handling</span>
        </div>
      </li>
      <li>
        <Link href='/track-order' className='co-benefit-link'>
          <MapPin size={20} aria-hidden />
          <div>
            <strong>Track Order</strong>
            <span>Order updates</span>
          </div>
        </Link>
      </li>
    </ul>
  );
}
