'use client';

import Link from 'next/link';
import { Bell, CreditCard, Heart, LifeBuoy, LogOut, MapPin, Package, Ticket, User, type LucideIcon } from 'lucide-react';
import type { Profile } from '@/lib/account';

export type SectionId = 'profile' | 'orders' | 'addresses' | 'payments' | 'coupons';
export type ActionKey = 'notifications' | 'help' | 'logout';

type Item =
  | { type: 'section'; id: SectionId; label: string; icon: LucideIcon }
  | { type: 'link'; href: string; label: string; icon: LucideIcon; badge?: 'wishlist' }
  | { type: 'action'; key: ActionKey; label: string; icon: LucideIcon };

const ITEMS: Item[] = [
  { type: 'section', id: 'profile', label: 'My Profile', icon: User },
  { type: 'section', id: 'orders', label: 'My Orders', icon: Package },
  { type: 'link', href: '/wishlist', label: 'Wishlist', icon: Heart, badge: 'wishlist' },
  { type: 'section', id: 'addresses', label: 'Saved Addresses', icon: MapPin },
  { type: 'link', href: '/account/payment-methods', label: 'Payment Methods', icon: CreditCard },
  { type: 'section', id: 'coupons', label: 'My Coupons', icon: Ticket },
  { type: 'action', key: 'notifications', label: 'Notifications', icon: Bell },
  { type: 'action', key: 'help', label: 'Help & Support', icon: LifeBuoy },
  { type: 'action', key: 'logout', label: 'Logout', icon: LogOut },
];

interface AccountSidebarProps {
  profile: Profile;
  wishlistCount: number;
  couponCount: number;
  active: SectionId;
  onSection: (id: SectionId) => void;
  onAction: (key: ActionKey) => void;
}

const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('') || 'V';

export default function AccountSidebar({ profile, wishlistCount, couponCount, active, onSection, onAction }: AccountSidebarProps) {
  const badge = (kind?: 'wishlist' | 'coupons') => {
    const n = kind === 'wishlist' ? wishlistCount : kind === 'coupons' ? couponCount : 0;
    return n > 0 ? <span className='ac-count'>{n}</span> : null;
  };

  return (
    <aside className='ac-sidebar' aria-label='Account'>
      <div className='ac-identity'>
        <span className='ac-avatar' aria-hidden>{initials(profile.fullName)}</span>
        <div className='ac-identity-text'>
          <p className='ac-name'>{profile.fullName}</p>
          <p className='ac-email'>{profile.email}</p>
          <p className='ac-demo-tag'>Demo account</p>
        </div>
      </div>

      <nav aria-label='Account sections'>
        <ul className='ac-nav'>
          {ITEMS.map((item) => {
            const Icon = item.icon;
            if (item.type === 'link') {
              return (
                <li key={item.label}>
                  <Link href={item.href} className='ac-nav-item'>
                    <Icon size={18} aria-hidden /> <span>{item.label}</span> {badge(item.badge)}
                  </Link>
                </li>
              );
            }
            if (item.type === 'section') {
              const isActive = active === item.id;
              return (
                <li key={item.label}>
                  <button type='button' className={'ac-nav-item' + (isActive ? ' is-active' : '')} aria-current={isActive ? 'true' : undefined} onClick={() => onSection(item.id)}>
                    <Icon size={18} aria-hidden /> <span>{item.label}</span>
                  </button>
                </li>
              );
            }
            return (
              <li key={item.label}>
                <button type='button' className='ac-nav-item' onClick={() => onAction(item.key)}>
                  <Icon size={18} aria-hidden /> <span>{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
