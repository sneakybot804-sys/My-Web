'use client';

import { useState } from 'react';
import { Bell, Package } from 'lucide-react';
import SmartImage from '@/components/SmartImage';
import Modal from '@/components/ui/Modal';
import { TRACKING_PACKAGE_IMAGE } from '@/data/images';
import type { DemoOrder } from '@/lib/orders';
import { STATUS_MESSAGE, currentStatus } from '@/lib/tracking';

export default function PackageStatusCard({ order }: { order: DemoOrder }) {
  const [open, setOpen] = useState(false);

  return (
    <div className='tr-package'>
      <div className='tr-package-media'>
        <SmartImage src={TRACKING_PACKAGE_IMAGE} alt='Black VYRO shipping box' label='VYRO package' />
      </div>

      <p className='tr-package-status' role='status'>
        <Package size={20} aria-hidden /> {STATUS_MESSAGE[currentStatus(order)]}
      </p>

      <button type='button' className='btn btn-outline tr-notify' onClick={() => setOpen(true)}>
        <Bell size={15} aria-hidden /> GET NOTIFICATIONS
      </button>

      <Modal open={open} onClose={() => setOpen(false)} title='Notifications'>
        <p>Live SMS and email updates need a connected notification service, which this demo does not have.</p>
        <p className='muted tr-modal-note'>Nothing was enabled and no alerts will be sent. You can come back to this page any time to see the latest saved status.</p>
        <button type='button' className='btn btn-dark btn-block' onClick={() => setOpen(false)}>GOT IT</button>
      </Modal>
    </div>
  );
}
