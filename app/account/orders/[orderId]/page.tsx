import type { Metadata } from 'next';
import OrderDetailsView from '@/components/order-details/OrderDetailsView';

export const metadata: Metadata = {
  title: 'Order Details | VYRO',
};

const safeDecode = (value: string) => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

export default async function OrderDetailsPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  return <OrderDetailsView orderId={safeDecode(orderId)} />;
}
