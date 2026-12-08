'use client';

import './account.css';
import '@/components/wishlist/wishlist.css';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useShop } from '@/context/ShopContext';
import {
  DEFAULT_PROFILE,
  loadAddresses,
  loadProfile,
  newId,
  saveAddresses,
  saveProfile,
  type AddressRecord,
  type AddressValues,
  type Profile,
} from '@/lib/account';
import { loadUserCoupons, getCouponStats } from '@/lib/coupons';
import { listOrders, type DemoOrder } from '@/lib/orders';
import AccountActionDialog from './AccountActionDialogs';
import AccountBanner from './AccountBanner';
import AccountBenefits from './AccountBenefits';
import AccountSidebar, { type ActionKey, type SectionId } from './AccountSidebar';
import AddressModal from './AddressModal';
import ConfirmDialog from './ConfirmDialog';
import ProfileCard from './ProfileCard';
import ProfileEditModal from './ProfileEditModal';
import RecentOrders from './RecentOrders';
import SavedAddresses from './SavedAddresses';
import { useBuyAgain } from './useBuyAgain';

type ModalState =
  | { kind: 'profile' }
  | { kind: 'address'; editing?: AddressRecord }
  | { kind: 'delete'; address: AddressRecord };

export default function AccountView() {
  const router = useRouter();
  const { wishlist, showToast } = useShop();
  const { buyAgain, dialog: buyAgainDialog } = useBuyAgain();
  const [ready, setReady] = useState(false);
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [addresses, setAddresses] = useState<AddressRecord[]>([]);
  const [orders, setOrders] = useState<DemoOrder[]>([]);
  const [active, setActive] = useState<SectionId>('profile');
  const [modal, setModal] = useState<ModalState | null>(null);
  const [action, setAction] = useState<ActionKey | null>(null);

  useEffect(() => {
    setProfile(loadProfile());
    setAddresses(loadAddresses());
    setOrders(listOrders());
    setReady(true);
  }, []);

  // Arriving from another account page with a #section link: scroll once the sections exist.
  useEffect(() => {
    if (!ready) return;
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView({ block: 'start' });
  }, [ready]);

  // Highlight the sidebar item for the section currently in view.
  useEffect(() => {
    if (!ready) return;
    const els = (['profile', 'orders', 'addresses'] as SectionId[])
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id as SectionId)),
      { rootMargin: '-35% 0px -55% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ready]);

  const goToSection = (id: SectionId) => {
    if (id === 'orders') {
      router.push('/account/orders');
      return;
    }
    setActive(id);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  /* Profile */
  const handleSaveProfile = (next: Profile): boolean => {
    if (!saveProfile(next)) return false;
    setProfile(next);
    setModal(null);
    showToast('Profile saved on this device');
    return true;
  };

  /* Addresses */
  const withDefault = (list: AddressRecord[], preferredId?: string): AddressRecord[] => {
    if (list.length === 0) return list;
    const defaultId = preferredId ?? list.find((a) => a.isDefault)?.id ?? list[0].id;
    return list.map((a) => ({ ...a, isDefault: a.id === defaultId }));
  };

  const persistAddresses = (list: AddressRecord[]): boolean => {
    if (!saveAddresses(list)) return false;
    setAddresses(list);
    return true;
  };

  const handleSaveAddress = (values: AddressValues, editingId?: string): boolean => {
    const record: AddressRecord = { ...values, id: editingId ?? newId('addr') };
    const base = editingId ? addresses.map((a) => (a.id === editingId ? record : a)) : [...addresses, record];
    const list = withDefault(base, record.isDefault || base.length === 1 ? record.id : undefined);
    if (!persistAddresses(list)) return false;
    setModal(null);
    showToast(editingId ? 'Address updated on this device' : 'Address saved on this device');
    return true;
  };

  const handleSetDefault = (a: AddressRecord) => {
    if (persistAddresses(withDefault(addresses, a.id))) showToast('Default address updated');
    else showToast('Could not update the default address');
  };

  const handleDeleteAddress = (a: AddressRecord) => {
    const list = withDefault(addresses.filter((x) => x.id !== a.id));
    if (persistAddresses(list)) showToast('Address deleted');
    else showToast('Could not delete the address');
    setModal(null);
  };

  return (
    <div className='ac-page'>
      <div className='container'>
        <div className='ac-layout'>
          {ready ? (
            <AccountSidebar
              profile={profile}
              wishlistCount={wishlist.length}
              couponCount={getCouponStats(loadUserCoupons()).available}
              active={active}
              onSection={(id) => {
                if (id === 'orders') {
                  router.push('/account/orders');
                  return;
                }
                if (id === 'coupons') {
                  router.push('/account/my_coupons');
                  return;
                }
                if (id === 'payments') {
                  router.push('/account/payment-methods');
                  return;
                }
                setActive(id);
                document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              onAction={setAction}
            />
          ) : (
            <aside className='ac-sidebar ac-loading' aria-busy='true' />
          )}

          <div className='ac-main'>
            <AccountBanner />
            {ready ? (
              <>
                <ProfileCard profile={profile} onEdit={() => setModal({ kind: 'profile' })} />
                <RecentOrders orders={orders} onBuyAgain={buyAgain} />
                <SavedAddresses
                  addresses={addresses}
                  onAdd={() => setModal({ kind: 'address' })}
                  onEdit={(a) => setModal({ kind: 'address', editing: a })}
                  onDelete={(a) => setModal({ kind: 'delete', address: a })}
                  onSetDefault={handleSetDefault}
                />
              </>
            ) : (
              <div className='ac-loading ac-loading-main' aria-busy='true' />
            )}
          </div>
        </div>

        <AccountBenefits />
      </div>

      {modal?.kind === 'profile' && <ProfileEditModal profile={profile} onSave={handleSaveProfile} onClose={() => setModal(null)} />}

      {modal?.kind === 'address' && (
        <AddressModal
          editing={modal.editing}
          defaultName={profile.fullName}
          defaultMobile={profile.mobile}
          onSave={(values) => handleSaveAddress(values, modal.editing?.id)}
          onClose={() => setModal(null)}
        />
      )}

      {modal?.kind === 'delete' && (
        <ConfirmDialog
          title='Delete address'
          message={`Delete the ${modal.address.type.toLowerCase()} address for ${modal.address.fullName}? This cannot be undone.`}
          confirmLabel='DELETE'
          danger
          onConfirm={() => handleDeleteAddress(modal.address)}
          onClose={() => setModal(null)}
        />
      )}

      {action && (
        <AccountActionDialog
          action={action}
          onClose={() => setAction(null)}
          onDemoCleared={() => {
            setProfile(DEFAULT_PROFILE);
            setAddresses([]);
          }}
        />
      )}

      {buyAgainDialog}
    </div>
  );
}
