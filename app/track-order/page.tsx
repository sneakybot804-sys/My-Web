import type { Metadata } from 'next';
import TrackOrderView from '@/components/tracking/TrackOrderView';

export const metadata: Metadata = {
  title: 'Track Your Order | VYRO',
};

type Param = string | string[] | undefined;
type Props = { searchParams: Promise<{ orderId?: Param; order?: Param }> };

const first = (value: Param) => (Array.isArray(value) ? value[0] : value);

export default async function TrackOrderPage({ searchParams }: Props) {
  const params = await searchParams;
  // `orderId` is the documented parameter; `order` is what the order success page already links with.
  const orderId = first(params.orderId) ?? first(params.order);
  return <TrackOrderView orderId={orderId} />;
}
