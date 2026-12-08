'use client';

import Link from 'next/link';
import Modal from '@/components/ui/Modal';
import { useShop } from '@/context/ShopContext';
import { DEMO_COUPONS } from '@/data/coupons';
import { clearAccountData } from '@/lib/account';
import type { ActionKey } from './AccountSidebar';
import ConfirmDialog from './ConfirmDialog';

const TITLES: Record<Exclude<ActionKey, 'logout'>, string> = {
  notifications: 'Notifications',
  help: 'Help & Support',
};

interface AccountActionDialogProps {
  action: ActionKey;
  onClose: () => void;
  /** Called after the demo profile and addresses were really cleared. */
  onDemoCleared?: () => void;
}

/** The dialogs behind the account sidebar items that have no page of their own. */
export default function AccountActionDialog({ action, onClose, onDemoCleared }: AccountActionDialogProps) {
  const { showToast } = useShop();

  // There is no sign-in, so Logout only offers to clear the demo data on this device.
  if (action === 'logout') {
    return (
      <ConfirmDialog
        title='Logout'
        message='This demo has no sign-in, so you are not logged in and there is nothing to log out of. You can clear the demo profile and saved addresses stored on this device instead. Orders, bag and wishlist are not affected.'
        confirmLabel='CLEAR DEMO DATA'
        danger
        onConfirm={() => {
          if (clearAccountData()) {
            onDemoCleared?.();
            showToast('Demo profile and saved addresses cleared from this device');
          } else {
            showToast('Could not clear the demo data');
          }
          onClose();
        }}
        onClose={onClose}
      />
    );
  }

  return (
    <Modal open onClose={onClose} title={TITLES[action]}>
      <div className='ac-info-modal'>
        {action === 'notifications' && <p>You have no notifications. Live order alerts need a connected notification service, which this demo does not have.</p>}
        {action === 'help' && (
          <>
            <p>Support is not connected in this demo. For help with an order, open Track Order and use Need Help there.</p>
            <Link href='/track-order' className='btn btn-dark ac-modal-link' onClick={onClose}>GO TO TRACK ORDER</Link>
          </>
        )}
      </div>
    </Modal>
  );
}
