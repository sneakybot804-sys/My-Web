'use client';

import Link from 'next/link';
import { LifeBuoy } from 'lucide-react';

/** Compact support card, reusing the account Help & Support flow. */
export default function NeedHelpCard({ orderId }: { orderId: string }) {
  return (
    <section className="od-card od-help" aria-labelledby="od-help-title">
      <h2 id="od-help-title">
        <LifeBuoy size={18} aria-hidden /> Need Help?
      </h2>
      <p className="od-help-text">Have questions about this order?</p>
      <Link href={`/account?support=${encodeURIComponent(orderId)}#help`} className="btn btn-outline od-full">
        Contact Support →
      </Link>
    </section>
  );
}