import type { Metadata } from 'next';
import CheckoutView from '@/components/checkout/CheckoutView';

export const metadata: Metadata = {
  title: 'Secure Checkout | VYRO',
};

// Force dynamic rendering since checkout uses client-side localStorage state
export const dynamic = 'force-dynamic';

export default function CheckoutPage() {
  return <CheckoutView />;
}
