'use client';

import { Check, Share2 } from 'lucide-react';

export type SortKey = 'newest' | 'oldest' | 'price-asc' | 'price-desc' | 'rating';

const SORTS: Array<{ value: SortKey; label: string }> = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Highest Rated' },
];

interface WishlistToolbarProps {
  count: number;
  allSelected: boolean;
  onToggleAll: () => void;
  sort: SortKey;
  onSort: (sort: SortKey) => void;
  onShare: () => void;
}

export default function WishlistToolbar({ count, allSelected, onToggleAll, sort, onSort, onShare }: WishlistToolbarProps) {
  return (
    <div className='wl-toolbar'>
      <label className='wl-selectall'>
        <input type='checkbox' checked={allSelected} onChange={onToggleAll} />
        <span className='wl-box' aria-hidden>{allSelected && <Check size={13} strokeWidth={3} />}</span>
        <span>Select All ({count})</span>
      </label>

      <div className='wl-toolbar-right'>
        <label className='wl-sort'>
          <span className='sr-only'>Sort wishlist</span>
          <select value={sort} onChange={(e) => onSort(e.target.value as SortKey)}>
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </label>
        <button type='button' className='btn btn-outline wl-share' onClick={onShare}>
          <Share2 size={15} aria-hidden /> Share Wishlist
        </button>
      </div>
    </div>
  );
}
