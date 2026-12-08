'use client';

import Link from 'next/link';
import { Heart, MapPin, ShieldCheck, Tag, type LucideIcon } from 'lucide-react';
import { useCatalog } from '@/context/CatalogContext';

interface Benefit {
  icon: LucideIcon;
  title: string;
  text: string;
  href?: string;
  onNavigate?: boolean;
}

const BENEFITS: Benefit[] = [
  { icon: ShieldCheck, title: 'Secure Account', text: 'Your data is safe with us.' },
  { icon: MapPin, title: 'Track Every Order', text: 'Order status updates.', href: '/track-order' },
  { icon: Heart, title: 'Save Your Favorites', text: 'Access your wishlist anytime.', href: '/wishlist' },
  { icon: Tag, title: 'Exclusive VYRO Offers', text: 'Get early access to sales.', href: '/#collection', onNavigate: true },
];

export default function AccountBenefits() {
  const { selectQuick } = useCatalog();

  return (
    <section className='ac-benefits' aria-labelledby='ac-benefits-title'>
      <h2 id='ac-benefits-title'>Your VYRO Account Benefits</h2>
      <ul>
        {BENEFITS.map(({ icon: Icon, title, text, href, onNavigate }) => {
          const body = (
            <>
              <Icon size={24} strokeWidth={1.5} aria-hidden />
              <span>
                <strong>{title}</strong>
                <small>{text}</small>
              </span>
            </>
          );
          return (
            <li key={title}>
              {href ? (
                <Link href={href} className='ac-benefit' onClick={onNavigate ? () => selectQuick('SALE') : undefined}>{body}</Link>
              ) : (
                <div className='ac-benefit'>{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
