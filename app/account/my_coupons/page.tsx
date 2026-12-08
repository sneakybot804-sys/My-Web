import type { Metadata } from 'next';
import MyCouponsPage from '@/components/account/MyCoupons';

export const metadata: Metadata = {
  title: 'My Coupons | VYRO',
  description: 'View and manage your VYRO coupons and exclusive offers.',
};

export default function MyCouponsRoute() {
  return <MyCouponsPage />;
}