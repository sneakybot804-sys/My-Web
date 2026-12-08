import type { Metadata } from 'next';
import AccountView from '@/components/account/AccountView';

export const metadata: Metadata = {
  title: 'My Account | VYRO',
};

export default function AccountPage() {
  return <AccountView />;
}
