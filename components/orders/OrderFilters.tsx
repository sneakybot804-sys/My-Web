'use client';

import { Search } from 'lucide-react';
import type { OrderTab } from '@/lib/orderDisplay';

export type OrderSort = 'newest' | 'oldest' | 'price-asc' | 'price-desc';

const TABS: Array<[OrderTab, string]> = [
  ['all', 'All'],
  ['processing', 'Processing'],
  ['shipped', 'Shipped'],
  ['delivered', 'Delivered'],
  ['cancelled', 'Cancelled'],
  ['returned', 'Returned'],
];

const SORTS: Array<{ value: OrderSort; label: string }> = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
];

interface OrderFiltersProps {
  tab: OrderTab;
  onTab: (tab: OrderTab) => void;
  counts: Record<OrderTab, number>;
  query: string;
  onQuery: (query: string) => void;
  sort: OrderSort;
  onSort: (sort: OrderSort) => void;
}

export default function OrderFilters({ tab, onTab, counts, query, onQuery, sort, onSort }: OrderFiltersProps) {
  return (
    <div className='or-controls'>
      <div className='or-tabs' role='group' aria-label='Filter orders by status'>
        {TABS.map(([key, label]) => (
          <button key={key} type='button' className={`or-tab${tab === key ? ' is-active' : ''}`} aria-pressed={tab === key} onClick={() => onTab(key)}>
            {label} ({counts[key]})
          </button>
        ))}
      </div>

      <div className='or-search-row'>
        <label className='or-search'>
          <Search size={16} aria-hidden />
          <span className='sr-only'>Search orders</span>
          <input type='search' value={query} placeholder='Search orders...' onChange={(e) => onQuery(e.target.value)} />
        </label>
        <label className='or-sort'>
          <span className='sr-only'>Sort orders</span>
          <select value={sort} onChange={(e) => onSort(e.target.value as OrderSort)}>
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}
