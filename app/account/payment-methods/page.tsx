import type { Metadata } from 'next';
import PaymentMethodsPage from '@/components/account/PaymentMethodsPage';

export const metadata: Metadata = {
  title: 'Payment Methods | VYRO',
};

export default function PaymentMethodsPageRoute() {
  return <PaymentMethodsPage />;
}
