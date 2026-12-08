'use client';

import './wishlist.css';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ChevronRight, Heart } from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { copyText } from '@/lib/clipboard';
import { useProductsByIds } from '@/lib/fetchProducts';
import { type ApiProduct } from '@/data/apiProducts';
import BulkBar from './BulkBar';
import EmptyWishlist from './EmptyWishlist';
import VariantModal, { type Selection } from './VariantModal';
import WishlistBanner from './WishlistBanner';
import WishlistCard from './WishlistCard';
import WishlistRecommendations from './WishlistRecommendations';
import WishlistToolbar, { type SortKey } from './WishlistToolbar';

interface Pending {
  need: ApiProduct[];
  direct: ApiProduct[];
  note?: string;
}

export default function WishlistView() {
  const { wishlist, toggleWishlist, addToCart, showToast, setPanel } = useShop();
  const [mounted, setMounted] = useState(false);
  const [sort, setSort] = useState<SortKey>('newest');
  const [selected, setSelected] = useState<number[]>([]);
  const [colors, setColors] = useState<Record<number, string>>({});
  const [pending, setPending] = useState<Pending | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Fetch products by wishlist IDs from API
  const { productsMap } = useProductsByIds(wishlist);

  // Saved products in the order they were saved (the wishlist only keeps ids, appended as they are added).
  const products = useMemo(() => {
    const list: ApiProduct[] = [];
    const seen = new Set<number>();
    for (const id of wishlist) {
      if (seen.has(id)) continue;
      seen.add(id);
      const p = productsMap.get(id);
      if (p) list.push(p);
    }
    return list;
  }, [wishlist, productsMap]);

  const items = useMemo(() => {
    const list = [...products];
    switch (sort) {
      case 'newest':
        return list.reverse();
      case 'price-asc':
        return list.sort((a, b) => a.price - b.price);
      case 'price-desc':
        return list.sort((a, b) => b.price - a.price);
      case 'rating':
        return list.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
      default:
        return list;
    }
  }, [products, sort]);

  const selectedIds = selected.filter((id) => products.some((p) => p.id === id));
  const allSelected = items.length > 0 && items.every((p) => selectedIds.includes(p.id));
  const selectedProducts = items.filter((p) => selectedIds.includes(p.id));

  const colorFor = (p: ApiProduct) => colors[p.id] ?? p.colors[0];

  const toggleSelect = (id: number) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const toggleAll = () => setSelected(allSelected ? [] : items.map((p) => p.id));

  const needsSize = (p: ApiProduct) => p.sizes.length > 1;

  const addOne = (p: ApiProduct) => {
    if (!p.inStock) {
      showToast(`${p.name} is sold out`);
      return;
    }
    if (needsSize(p)) {
      setPending({ need: [p], direct: [] });
      return;
    }
    addToCart(p.id, colorFor(p), { size: p.sizes[0] });
  };

  const addSelected = () => {
    const available = selectedProducts.filter((p) => p.inStock);
    const soldOut = selectedProducts.length - available.length;
    const skipped = soldOut > 0 ? `${soldOut} sold out ${soldOut === 1 ? 'item was' : 'items were'} not added.` : undefined;
    const need = available.filter(needsSize);
    const direct = available.filter((p) => !needsSize(p));

    if (available.length === 0) {
      showToast('The selected items are sold out');
      return;
    }
    if (need.length > 0) {
      setPending({ need, direct, note: skipped });
      return;
    }
    direct.forEach((p) => addToCart(p.id, colorFor(p), { size: p.sizes[0], silent: true }));
    showToast(`Added ${direct.length} ${direct.length === 1 ? 'item' : 'items'} to bag.${skipped ? ` ${skipped}` : ''}`, {
      label: 'View bag',
      onClick: () => setPanel('bag'),
    });
  };

  const confirmPending = (selections: Record<number, Selection>) => {
    if (!pending) return;
    pending.direct.forEach((p) => addToCart(p.id, colorFor(p), { size: p.sizes[0], silent: true }));
    pending.need.forEach((p) => {
      const s = selections[p.id];
      if (s) addToCart(p.id, s.color, { size: s.size, silent: true });
    });
    const n = pending.direct.length + pending.need.length;
    showToast(`Added ${n} ${n === 1 ? 'item' : 'items'} to bag`, { label: 'View bag', onClick: () => setPanel('bag') });
    setPending(null);
  };

  const removeSelected = () => {
    const ids = selectedProducts.map((p) => p.id);
    ids.forEach((id) => toggleWishlist(id));
    setSelected([]);
    showToast(`Removed ${ids.length} ${ids.length === 1 ? 'item' : 'items'} from wishlist`);
  };

  // Wishlists live on this device, so a link to this page would not show the same items to someone else.
  // Sharing sends the list of product links instead.
  const share = async () => {
    const origin = window.location.origin;
    const text = `My VYRO wishlist:\n${items.map((p) => `${p.name} - ${origin}/products/${p.slug}`).join('\n')}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'My VYRO wishlist', text });
        showToast('Wishlist shared');
        return;
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
    }
    const ok = await copyText(text);
    showToast(ok ? 'Wishlist product links copied' : 'Could not share or copy the wishlist');
  };

  const count = products.length;

  return (
    <div className='wl-page'>
      <div className='container'>
        <nav className='wl-bc' aria-label='Breadcrumb'>
          <ol>
            <li><Link href='/'>Home</Link></li>
            <li><ChevronRight size={12} aria-hidden /><Link href='/account'>My Account</Link></li>
            <li><ChevronRight size={12} aria-hidden /><span aria-current='page'>Wishlist</span></li>
          </ol>
        </nav>

        <div className='wl-top'>
          <div className='wl-heading'>
            <h1>MY WISHLIST <Heart size={30} aria-hidden /></h1>
            {mounted && <p className='wl-count'>{count} {count === 1 ? 'ITEM' : 'ITEMS'}</p>}
            <p className='muted'>Your saved styles, ready when you are.</p>
          </div>
          <WishlistBanner />
        </div>

        {!mounted ? (
          <div className='wl-loading' aria-busy='true' />
        ) : count === 0 ? (
          <EmptyWishlist />
        ) : (
          <>
            <WishlistToolbar count={count} allSelected={allSelected} onToggleAll={toggleAll} sort={sort} onSort={setSort} onShare={share} />
            <p className='muted wl-share-note'>Wishlists are saved on this device only, so sharing sends a list of product links.</p>
            <BulkBar count={selectedIds.length} onRemove={removeSelected} onAddToBag={addSelected} />

            <div className='wl-grid'>
              {items.map((p) => (
                <WishlistCard
                  key={p.id}
                  product={p}
                  selected={selectedIds.includes(p.id)}
                  onSelect={toggleSelect}
                  color={colorFor(p)}
                  onColor={(id, c) => setColors((prev) => ({ ...prev, [id]: c }))}
                  onAdd={addOne}
                  onRemove={(prod) => toggleWishlist(prod.id)}
                />
              ))}
            </div>
          </>
        )}

        {mounted && <WishlistRecommendations onAdd={addOne} />}
      </div>

      {pending && (
        <VariantModal
          title='Choose your size'
          items={pending.need.map((p) => ({ product: p, color: colorFor(p) }))}
          confirmLabel={`ADD ${pending.need.length + pending.direct.length} ${pending.need.length + pending.direct.length === 1 ? 'ITEM' : 'ITEMS'} TO BAG`}
          note={pending.note}
          onConfirm={confirmPending}
          onClose={() => setPending(null)}
        />
      )}
    </div>
  );
}
