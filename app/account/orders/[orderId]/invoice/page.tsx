import type { Metadata } from 'next';
import InvoiceView from '@/components/order-details/InvoiceView';

export const metadata: Metadata = {
  title: 'Invoice | VYRO',
};

const safeDecode = (value: string) => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

type Props = {
  params: Promise<{ orderId: string }>;
  searchParams: Promise<{ print?: string | string[] }>;
};

export default async function InvoicePage({ params, searchParams }: Props) {
  const { orderId } = await params;
  const { print } = await searchParams;
  const autoPrint = (Array.isArray(print) ? print[0] : print) === '1';
  return <InvoiceView orderId={safeDecode(orderId)} autoPrint={autoPrint} />;
}
