'use client';

import { Briefcase, Home, MapPin, Plus, type LucideIcon } from 'lucide-react';
import { formatMobile, type AddressRecord } from '@/lib/account';
import type { AddressType } from '@/lib/checkoutValidation';
import ActionMenu from './ActionMenu';

const ICONS: Record<AddressType, LucideIcon> = { Home, Work: Briefcase, Other: MapPin };

interface SavedAddressesProps {
  addresses: AddressRecord[];
  onAdd: () => void;
  onEdit: (address: AddressRecord) => void;
  onDelete: (address: AddressRecord) => void;
  onSetDefault: (address: AddressRecord) => void;
}

export default function SavedAddresses({ addresses, onAdd, onEdit, onDelete, onSetDefault }: SavedAddressesProps) {
  return (
    <section id='addresses' className='ac-card' aria-labelledby='ac-addresses-title'>
      <div className='ac-card-head'>
        <h2 id='ac-addresses-title'>Saved Addresses</h2>
      </div>

      {addresses.length === 0 && <p className='muted ac-empty-line'>No saved addresses yet. Add one to speed up checkout.</p>}

      <div className='ac-addresses'>
        {addresses.map((a) => {
          const Icon = ICONS[a.type];
          return (
            <article key={a.id} className='ac-address'>
              <div className='ac-address-top'>
                <span className='ac-address-type'><Icon size={15} aria-hidden /> {a.type}</span>
                {a.isDefault && <span className='ac-default'>Default</span>}
                <ActionMenu
                  label={`More actions for ${a.type} address`}
                  items={[
                    ...(a.isDefault ? [] : [{ label: 'Set as default', onSelect: () => onSetDefault(a) }]),
                    { label: 'Delete', onSelect: () => onDelete(a), danger: true },
                  ]}
                />
              </div>
              <address className='ac-address-body'>
                <strong>{a.fullName}</strong>
                <span>{formatMobile(a.mobile)}</span>
                <span>{a.house}</span>
                <span>{a.area}</span>
                {a.landmark && <span>Landmark: {a.landmark}</span>}
                <span>{a.city}, {a.state}</span>
                <span>PIN {a.pincode}</span>
              </address>
              <button type='button' className='btn btn-outline ac-btn-sm' onClick={() => onEdit(a)}>EDIT</button>
            </article>
          );
        })}

        <button type='button' className='ac-address ac-add' onClick={onAdd}>
          <span className='ac-add-icon' aria-hidden><Plus size={22} /></span>
          <span>Add New Address</span>
        </button>
      </div>
    </section>
  );
}
