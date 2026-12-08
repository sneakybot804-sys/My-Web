'use client';

import { useState, type ReactNode } from 'react';
import VariantModal from '@/components/wishlist/VariantModal';
import { useShop } from '@/context/ShopContext';
import { getProduct, type Product } from '@/data/products';
import type { DemoOrder } from '@/lib/orders';

interface BuyLine {
  product: Product;
  color: string;
  size?: string;
  qty: number;
}

interface BuyState {
  ready: BuyLine[];
  need: BuyLine[];
  skipped: number;
}

/**
 * Re-adds the items of a past order to the shared bag, keeping the saved colour, size and quantity.
 * Asks for a size when it was not saved or is no longer offered, and reports unavailable items.
 * Render `dialog` somewhere in the page.
 */
export function useBuyAgain(): { buyAgain: (order: DemoOrder) => void; dialog: ReactNode } {
  const { addToCart, showToast, setPanel } = useShop();
  const [state, setState] = useState<BuyState | null>(null);

  const commit = (lines: BuyLine[], skipped: number) => {
    lines.forEach((l) => addToCart(l.product.id, l.color, { size: l.size, qty: l.qty, silent: true }));
    const n = lines.length;
    const note = skipped > 0 ? ` ${skipped} unavailable ${skipped === 1 ? 'item was' : 'items were'} skipped.` : '';
    showToast(`Added ${n} ${n === 1 ? 'item' : 'items'} to bag.${note}`, { label: 'View bag', onClick: () => setPanel('bag') });
  };

  const buyAgain = (order: DemoOrder) => {
    const ready: BuyLine[] = [];
    const need: BuyLine[] = [];
    let skipped = 0;
    for (const item of order.items) {
      const product = getProduct(item.productId);
      if (!product || !product.inStock) {
        skipped += 1;
        continue;
      }
      const color = product.colors.includes(item.color) ? item.color : product.colors[0];
      const size =
        item.size && product.sizes.includes(item.size) ? item.size : product.sizes.length <= 1 ? product.sizes[0] : undefined;
      (size ? ready : need).push({ product, color, size, qty: item.qty });
    }
    if (ready.length + need.length === 0) {
      showToast('These items are no longer available');
      return;
    }
    if (need.length > 0) {
      setState({ ready, need, skipped });
      return;
    }
    commit(ready, skipped);
  };

  const dialog = state ? (
    <VariantModal
      title='Choose your size'
      items={state.need.map((l) => ({ product: l.product, color: l.color }))}
      confirmLabel={`ADD ${state.ready.length + state.need.length} ${state.ready.length + state.need.length === 1 ? 'ITEM' : 'ITEMS'} TO BAG`}
      note={state.skipped > 0 ? `${state.skipped} unavailable ${state.skipped === 1 ? 'item was' : 'items were'} not added.` : 'The size for these items was not saved with the order.'}
      onConfirm={(selections) => {
        const chosen = state.need.map((l) => {
          const s = selections[l.product.id];
          return { ...l, size: s?.size ?? l.size, color: s?.color ?? l.color };
        });
        commit([...state.ready, ...chosen], state.skipped);
        setState(null);
      }}
      onClose={() => setState(null)}
    />
  ) : null;

  return { buyAgain, dialog };
}
