import type { Metadata } from 'next';
import OrderSuccessView from '@/components/order-success/OrderSuccessView';

export const metadata: Metadata = {
  title: 'Order Confirmed | VYRO',
};

type Props = { searchParams: Promise<{ order?: string | string[] }> };

export default async function OrderSuccessPage({ searchParams }: Props) {
  const { order } = await searchParams;
  const orderId = Array.isArray(order) ? order[0] : order;
  return <OrderSuccessView orderId={orderId} />;
}
