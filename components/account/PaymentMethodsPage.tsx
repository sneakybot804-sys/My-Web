'use client';

import './account.css';
import './payment-methods.css';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Lock } from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import AccountSidebar, { type SectionId } from './AccountSidebar';
import ConfirmDialog from './ConfirmDialog';
import PaymentMethodCard from './PaymentMethodCard';
import AddPaymentForm from './AddPaymentForm';
import { loadPaymentMethods, setDefault, savePaymentMethods, deletePaymentMethod, type PaymentMethod } from '@/lib/payments';
import { DEFAULT_PROFILE, loadProfile, type Profile } from '@/lib/account';
import { loadUserCoupons, getCouponStats } from '@/lib/coupons';
import { formatPrice } from '@/lib/format';
import { type ApiProduct } from '@/data/apiProducts';

export default function PaymentMethodsPage() {
  const { wishlist, toggleWishlist, addToCart, showToast } = useShop();
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [pendingDelete, setPendingDelete] = useState<PaymentMethod | null>(null);
  const [active, setActive] = useState<SectionId>('payments');
  const [recommendedProducts, setRecommendedProducts] = useState<ApiProduct[]>([]);
  const [isLoadingRecommendations, setIsLoadingRecommendations] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setProfile(loadProfile());
    setMethods(loadPaymentMethods());
  }, []);

  // Fetch recommended products
  useEffect(() => {
    async function fetchRecommended() {
      try {
        const res = await fetch('/api/public/products?limit=6&sort=bestselling');
        if (!res.ok) throw new Error('Failed to fetch recommendations');
        const data = await res.json();
        setRecommendedProducts(data.products || []);
      } catch (err) {
        console.error('Failed to load recommended products:', err);
        setRecommendedProducts([]);
      } finally {
        setIsLoadingRecommendations(false);
      }
    }
    fetchRecommended();
  }, []);

  const handleDelete = () => {
    if (!pendingDelete) return;
    const ok = deletePaymentMethod(pendingDelete.id);
    setMethods(loadPaymentMethods());
    setPendingDelete(null);
    showToast(ok ? 'Payment method deleted' : 'Could not delete the payment method');
  };

  const handleSetDefault = (id: string) => {
    const ok = savePaymentMethods(setDefault(loadPaymentMethods(), id));
    setMethods(loadPaymentMethods());
    showToast(ok ? 'Default payment method updated' : 'Could not update the default payment method');
  };

  const handleEdit = (method: PaymentMethod) => {
    showToast(`Edit ${method.label}`);
  };

  if (!mounted) {
    return (
      <div className="ac-page">
        <div className="container">
          <div className="ac-layout">
            <aside className="ac-sidebar ac-loading" aria-busy="true" />
            <main className="ac-main ac-loading-main" aria-busy="true" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="ac-page">
      <div className="container">
        <div className="ac-layout">
          <AccountSidebar
            profile={profile}
            wishlistCount={wishlist.length}
            couponCount={getCouponStats(loadUserCoupons()).available}
            active={active}
            onSection={(id) => setActive(id)}
            onAction={() => undefined}
          />

          <div className="ac-main">
            <nav className="pm-breadcrumbs" aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              <span aria-hidden>\&#62;</span>
              <Link href="/account">My Account</Link>
              <span aria-hidden>\&#62;</span>
              <span aria-current="page">Payment Methods</span>
            </nav>

            <div className="pm-head">
              <h1>PAYMENT METHODS</h1>
              <p>Save your preferred payment methods for faster checkout experience.</p>
            </div>

            <div className="pm-cols">
              <section className="pm-card" aria-labelledby="pm-saved-title">
                <div className="pm-card-title">
                  <h2 id="pm-saved-title">Saved Payment Methods</h2>
                </div>

                {methods.length === 0 ? (
                  <div className="pm-empty">
                    <p><strong>No saved payment methods yet.</strong></p>
                    <p className="muted">Add a payment method to speed up checkout.</p>
                  </div>
                ) : (
                  <div className="pm-methods">
                    {methods.map((method) => (
                      <PaymentMethodCard
                        key={method.id}
                        method={method}
                        onEdit={() => handleEdit(method)}
                        onDelete={() => setPendingDelete(method)}
                        onSetDefault={() => handleSetDefault(method.id)}
                      />
                    ))}
                  </div>
                )}
              </section>

              <AddPaymentForm
                onSaved={() => {
                  setMethods(loadPaymentMethods());
                  showToast('Payment method added successfully');
                }}
                onError={() => showToast('Could not save the payment method')}
              />
            </div>

            <div className="pm-banner">
              <span className="pm-banner-icon" aria-hidden><Lock size={22} /></span>
              <div className="pm-banner-copy">
                <h3>Your Security is Our Priority</h3>
                <p>
                  We do not store your card details on our servers. All payment methods are securely stored and
                  processed by our trusted payment partners.
                </p>
                <Link href="/security" className="pm-banner-link">
                  Learn More
                </Link>
              </div>
            </div>

            <div className="pm-security">
              <span className="pm-security-icon" aria-hidden><Lock size={16} /></span>
              <div className="pm-security-body">
                <div className="pm-security-head">Your payment information is encrypted and securely processed.</div>
                <div className="pm-security-sub">Your card details are never stored on our servers.</div>
              </div>
              <div className="pm-security-features">
                <div className="pm-feature">
                  <strong>Secure Payments</strong>
                  <span>256-bit encryption protects your data.</span>
                </div>
                <div className="pm-feature">
                  <strong>PCI Compliant</strong>
                  <span>Industry-standard security practices.</span>
                </div>
                <div className="pm-feature">
                  <strong>Trusted Gateway</strong>
                  <span>Powered by Razorpay.</span>
                </div>
              </div>
            </div>

            <section className="pm-recommend" aria-labelledby="pm-rec-title">
              <div className="pm-rec-head">
                <h2 id="pm-rec-title">YOU MAY ALSO LIKE</h2>
                <Link href="/#collection" className="pm-rec-view-all">View All &rarr;</Link>
              </div>
              <div className="pm-carousel pm-carousel-track">
                {isLoadingRecommendations ? (
                  [1, 2, 3, 4, 5, 6].map((i) => (
                    <div key={i} className="pm-product skeleton" />
                  ))
                ) : recommendedProducts.length === 0 ? (
                  <p className="pm-empty-products">No products available yet.</p>
                ) : (
                  recommendedProducts.map((product) => (
                    <article key={product.id} className="pm-product">
                      <div className="pm-product-media">
                        <Link href={`/products/${product.slug}`} className="card-img-link" aria-label={`View ${product.name}`}>
                          <img src={product.image} alt={product.name} loading="lazy" />
                        </Link>
                        {product.badge && (
                          <span className={`pm-product-badge pm-badge-${product.badge.toLowerCase()}`}>
                            {product.badge}
                          </span>
                        )}
                        <button
                          type="button"
                          className={`wish${wishlist.includes(product.id) ? ' is-on' : ''}`}
                          aria-pressed={wishlist.includes(product.id)}
                          aria-label={wishlist.includes(product.id) ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleWishlist(product.id);
                          }}
                        >
                          <svg width="18" height="18" viewBox="0 0 24 24" fill={wishlist.includes(product.id) ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                          </svg>
                        </button>
                      </div>
                      <div className="pm-product-info">
                        <Link href={`/products/${product.slug}`} className="card-title">{product.name}</Link>
                        <div className="pm-product-price">
                          <strong>{formatPrice(product.price)}</strong>
                          {product.originalPrice > product.price && (
                            <>
                              <span>{formatPrice(product.originalPrice)}</span>
                              <span className="pm-product-off">{product.discount}% OFF</span>
                            </>
                          )}
                        </div>
                        <div className="rating">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" aria-hidden>
                            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                          </svg>
                          <span>{product.rating}</span>
                          <span className="muted">({product.reviews})</span>
                        </div>
                        <button
                          className="btn btn-dark btn-sm btn-block"
                          onClick={() => {
                            addToCart(product.id, product.colors[0], { size: product.sizes.includes('M') ? 'M' : product.sizes[0] });
                            showToast(`${product.name} added to bag`);
                          }}
                          disabled={!product.inStock}
                        >
                          {product.inStock ? 'Add to Cart' : 'Sold Out'}
                        </button>
                      </div>
                    </article>
                  ))
                )}
              </div>
            </section>
          </div>
        </div>
      </div>

      {pendingDelete && (
        <ConfirmDialog
          title="Delete payment method"
          message={`Remove ${pendingDelete.label}? This cannot be undone.`}
          confirmLabel="DELETE"
          danger
          onConfirm={handleDelete}
          onClose={() => setPendingDelete(null)}
        />
      )}
    </div>
  );
}