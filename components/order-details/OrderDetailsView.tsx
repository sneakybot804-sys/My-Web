'use client';

import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import OrderInfoCard from './OrderInfoCard';
import OrderTotalsCard from './OrderTotalsCard';
import OrderAddressCard from './OrderAddressCard';
import ProductDetailsCard from './ProductDetailsCard';
import ShipmentCard from './ShipmentCard';
import PaymentCard from './PaymentCard';
import DetailsTimeline from './DetailsTimeline';
import NeedHelpCard from './NeedHelpCard';
import { useShop } from '@/context/ShopContext';
import { getOrder, seedDemoOrders } from '@/lib/orders';
import { currentStatus } from '@/lib/tracking';
import { isReturnEligible } from '@/lib/returns';
import { formatOrderDate } from '@/lib/delivery';

export default function OrderDetailsView({ orderId }: { orderId: string }) {
  seedDemoOrders();
  const order = getOrder(orderId);
  const { addToCart, showToast } = useShop();
  const returnable = order ? isReturnEligible(order) : false;

  if (!order) {
    return (
      <div className="container">
        <div className="od-page-header">
          <Link href="/account/orders" className="od-back-link">
            <ChevronLeft size={18} />
            <span>Back to Orders</span>
          </Link>
          <div className="od-page-title">
            <h1>Order Not Found</h1>
            <span className="od-badge od-badge-cancelled">ORDER NOT FOUND</span>
          </div>
          <div className="od-empty">
            <p>The order you requested does not exist.</p>
            <Link href="/account/orders" className="btn btn-dark">
              Back to My Orders
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleBuyAgain = () => {
    order.items.forEach((item) => {
      addToCart(item.productId, item.color, { qty: item.qty, size: item.size });
    });
    showToast(`Added ${order.items.length} item${order.items.length !== 1 ? 's' : ''} to bag`, {
      label: 'View bag',
      onClick: () => {},
    });
  };

  const handleReturn = () => {
    showToast('Return / Exchange request submitted', {
      label: 'View orders',
      onClick: () => { window.location.assign('/account/orders'); },
    });
  };

  return (
    <div className="od-page">
      <div className="container od-container">
        <div className="od-layout">
          <main className="od-main">
            <nav className="od-breadcrumb" aria-label="Breadcrumb">
              <ol>
                <li><Link href='/'>Home</Link></li>
                <li aria-hidden>›</li>
                <li><Link href='/account'>My Account</Link></li>
                <li aria-hidden>›</li>
                <li><Link href='/account/orders'>My Orders</Link></li>
                <li aria-hidden>›</li>
                <li aria-current='page'>Order Details</li>
              </ol>
            </nav>

            <header className="od-header">
              <div className="od-heading">
                <h1>Order #{order.id}</h1>
                <span className={`od-badge od-badge-${currentStatus(order)}`}>{currentStatus(order).toUpperCase()}</span>
              </div>
              <p className="od-subtitle">Placed on {formatOrderDate(order.createdAt)}</p>
              <button type="button" className="btn btn-dark od-download" onClick={() => window.print()}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <polyline points="6 9 6 2 18 2 18 9"></polyline>
                  <path d="M6 21H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2"></path>
                  <polyline points="18 9 18 21"></polyline>
                  <path d="M21 13v-5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v6"></path>
                </svg>
                Download Invoice
              </button>
            </header>

            <div className="od-grid">
              <div className="od-main-col">
                <DetailsTimeline order={order} />
                <ProductDetailsCard order={order} returnable={returnable} onBuyAgain={handleBuyAgain} onReturn={handleReturn} />
              </div>

              <div className="od-sidebar-col">
                <OrderInfoCard order={order} />
                <OrderTotalsCard order={order} />
                <PaymentCard order={order} />
                <ShipmentCard order={order} />
              </div>
            </div>

            <OrderAddressCard order={order} />
            <NeedHelpCard orderId={order.id} />
          </main>
        </div>
      </div>
    </div>
  );
}