'use client';

import { ShoppingBag, Trash2 } from 'lucide-react';

interface BulkBarProps {
  count: number;
  onRemove: () => void;
  onAddToBag: () => void;
}

export default function BulkBar({ count, onRemove, onAddToBag }: BulkBarProps) {
  if (count === 0) return null;
  return (
    <div className='wl-bulk' role='region' aria-label='Bulk actions'>
      <p aria-live='polite'><strong>{count}</strong> {count === 1 ? 'item' : 'items'} selected</p>
      <div className='wl-bulk-actions'>
        <button type='button' className='btn btn-outline wl-bulk-btn' onClick={onRemove}>
          <Trash2 size={15} aria-hidden /> Remove Selected
        </button>
        <button type='button' className='btn btn-dark wl-bulk-btn' onClick={onAddToBag}>
          <ShoppingBag size={15} aria-hidden /> Add Selected to Bag
        </button>
      </div>
    </div>
  );
}
