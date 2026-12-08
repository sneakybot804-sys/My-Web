import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '../globals.css';
import Providers from '@/components/Providers';
import AdminLayout from '@/components/AdminLayout';

export const metadata: Metadata = {
  title: 'VYRO Admin Dashboard',
  description: 'VYRO Admin Command Center',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function AdminLayoutWrapper({ children }: { children: ReactNode }) {
  return (
    <Providers>
      <AdminLayout>{children}</AdminLayout>
    </Providers>
  );
}