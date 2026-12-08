'use client';

import './orders.css';
import '@/components/account/account.css';
import '@/components/wishlist/wishlist.css';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronRight, Package } from 'lucide-react';
import AccountActionDialog from '@/components/account/AccountActionDialogs';
import AccountBanner from '@/components/account/AccountBanner';
import AccountSidebar, { type ActionKey, type SectionId } from '@/components/account/AccountSidebar';
import ConfirmDialog from '@/components/account/ConfirmDialog';
import { useBuyAgain } from '@/components/account/useBuyAgain';
import VariantModal from '@/components/wishlist/VariantModal';
import WishlistRecommendations from '@/components/wishlist/WishlistRecommendations';
import { useShop } from '@/context/ShopContext';
import { loadUserCoupons, getCouponStats } from '@/lib/coupons';
import type { Product } from '@/data/products';
import type { ApiProduct } from '@/data/apiProducts';
import { DEFAULT_PROFILE, loadProfile, type Profile } from '@/lib/account';
import { matchesQuery, statusGroup, type OrderTab } from '@/lib/orderDisplay';
import { listOrders, updateOrder, type DemoOrder } from '@/lib/orders';
import OrderCard from './OrderCard';
import OrderFilters, { type OrderSort } from './OrderFilters';
import OrdersSupportCard from './OrdersSupportCard';
import ReturnModal from './ReturnModal';

export default function OrdersView() {
  const router = useRouter();
  const { wishlist, addToCart, showToast } = useShop();
  const { buyAgain, dialog: buyAgainDialog } = useBuyAgain();

  const [ready, setReady] = useState(false);
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [orders, setOrders] = useState<DemoOrder[]>([]);
  const [tab, setTab] = useState<OrderTab>('all');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<OrderSort>('newest');
  const [cancelling, setCancelling] = useState<DemoOrder | null>(null);
  const [returning, setReturning] = useState<DemoOrder | null>(null);
  const [action, setAction] = useState<ActionKey | null>(null);
  const [pick, setPick] = useState<Product | null>(null);

  useEffect(() => {
    setProfile(loadProfile());
    setOrders(listOrders());
    setReady(true);
  }, []);

  const counts = useMemo(() => {
    const c: Record<OrderTab, number> = { all: orders.length, processing: 0, shipped: 0, delivered: 0, cancelled: 0, returned: 0 };
    orders.forEach((o) => {
      c[statusGroup(o)] += 1;
    });
    return c;
  }, [orders]);

  // Status tab, search and sort are applied together; changing one never resets the others.
  const visible = useMemo(() => {
    const list = orders.filter((o) => (tab === 'all' || statusGroup(o) === tab) && matchesQuery(o, query));
    switch (sort) {
      case 'oldest':
        return list.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
      case 'price-asc':
        return list.sort((a, b) => a.totals.total - b.totals.total);
      case 'price-desc':
        return list.sort((a, b) => b.totals.total - a.totals.total);
      default:
        return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
  }, [orders, tab, query, sort]);

  const goToSection = (id: SectionId) => {
    if (id === 'orders') window.scrollTo({ top: 0, behavior: 'smooth' });
    else router.push(`/account#${id}`);
  };

  const confirmCancel = (order: DemoOrder) => {
    const next = updateOrder(order.id, (o) => ({
      ...o,
      status: 'cancelled',
      events: [...(o.events ?? []), { status: 'cancelled', at: new Date().toISOString() }],
    }));
    if (next) {
      setOrders(listOrders());
      showToast('Demo order cancelled');
    } else {
      showToast('Could not cancel the order');
    }
    setCancelling(null);
  };

  // Recommendation Add to Bag: sizes must be chosen first for products that have several.
  const addProduct = (p: ApiProduct) => {
    if (!p.inStock) {
      showToast(`${p.name} is sold out`);
      return;
    }
    if (p.sizes.length > 1) {
      setPick(p as Product);
      return;
    }
    addToCart(p.id, p.colors[0], { size: p.sizes[0] });
  };

  const total = orders.length;

  return (
    <div className='ac-page'>
      <div className='container'>
        <div className='ac-layout'>
          {ready ? (
            <AccountSidebar
              profile={profile}
              wishlistCount={wishlist.length}
              couponCount={getCouponStats(loadUserCoupons()).available}
              active='orders'
              onSection={goToSection}
              onAction={setAction}
            />
          ) : (
            <aside className='ac-sidebar ac-loading' aria-busy='true' />
          )}

          <div className='ac-main'>
            <AccountBanner />

            <nav className='or-bc' aria-label='Breadcrumb'>
              <ol>
                <li><Link href='/'>Home</Link></li>
                <li><ChevronRight size={12} aria-hidden /><Link href='/account'>My Account</Link></li>
                <li><ChevronRight size={12} aria-hidden /><span aria-current='page'>My Orders</span></li>
              </ol>
            </nav>

            <div className='or-head'>
              <h1>MY ORDERS</h1>
              <p className='muted'>View and manage all your orders in one place.</p>
              {ready && (
                <p className='or-count'>
                  {total} {total === 1 ? 'order' : 'orders'} placed so far. <span className='muted'>Orders are saved on this device only (demo).</span>
                </p>
              )}
            </div>

            {!ready ? (
              <div className='ac-loading ac-loading-main' aria-busy='true' />
            ) : total === 0 ? (
              <section className='or-empty' aria-labelledby='or-empty-title'>
                <Package size={64} strokeWidth={1.25} aria-hidden />
                <h2 id='or-empty-title'>NO ORDERS YET</h2>
                <p className='muted'>Your next favorite look is waiting for you.</p>
                <Link href='/#collection' className='btn btn-dark'>START SHOPPING</Link>
              </section>
            ) : (
              <>
                <OrderFilters tab={tab} onTab={setTab} counts={counts} query={query} onQuery={setQuery} sort={sort} onSort={setSort} />

                {visible.length === 0 ? (
                  <div className='or-empty or-empty-filter' role='status'>
                    <p><strong>No orders match your filters.</strong></p>
                    <button type='button' className='btn btn-outline' onClick={() => { setTab('all'); setQuery(''); }}>CLEAR FILTERS</button>
                  </div>
                ) : (
                  <div className='or-list'>
                    {visible.map((o) => (
                      <OrderCard
                        key={o.id}
                        order={o}
                        onBuyAgain={buyAgain}
                        onDetails={(x) => router.push(`/account/orders/${encodeURIComponent(x.id)}`)}
                        onCancel={setCancelling}
                        onReturn={setReturning}
                      />
                    ))}
                  </div>
                )}
              </>
            )}

            <OrdersSupportCard onContact={() => setAction('help')} />
          </div>
        </div>

        {ready && <WishlistRecommendations onAdd={addProduct} />}
      </div>

      {cancelling && (
        <ConfirmDialog
          title='Cancel order'
          message={`Cancel order #${cancelling.id}? This is a demo order, so nothing was charged and there is nothing to refund. This cannot be undone.`}
          confirmLabel='CANCEL ORDER'
          danger
          onConfirm={() => confirmCancel(cancelling)}
          onClose={() => setCancelling(null)}
        />
      )}

      {returning && <ReturnModal order={returning} onClose={() => setReturning(null)} />}

      {action && <AccountActionDialog action={action} onClose={() => setAction(null)} onDemoCleared={() => setProfile(DEFAULT_PROFILE)} />}

      {pick && (
        <VariantModal
          title='Choose your size'
          items={[{ product: pick, color: pick.colors[0] }]}
          confirmLabel='ADD TO BAG'
          onConfirm={(selections) => {
            const s = selections[pick.id];
            if (s) addToCart(pick.id, s.color, { size: s.size });
            setPick(null);
          }}
          onClose={() => setPick(null)}
        />
      )}

      {buyAgainDialog}
    </div>
  );
}
