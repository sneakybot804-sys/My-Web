'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Copy, Check, Ticket, Star, X, Search, ChevronDown, Tag } from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { DEFAULT_PROFILE, loadProfile, type Profile } from '@/lib/account';
import { loadUserCoupons, saveUserCoupons, useCoupon, getCouponStats, filterCoupons, type UserCoupon } from '@/lib/coupons';
import { formatPrice, type Product } from '@/data/products';
import AccountSidebar, { type SectionId, type ActionKey } from './AccountSidebar';
import Modal from '@/components/ui/Modal';
import './MyCoupons.css';

interface APIProduct {
  id: number;
  name: string;
  price: number;
  originalPrice: number;
  discount: number;
  rating: number;
  reviews: number;
  category: string;
  gender: string;
  sizes: string[];
  colors: string[];
  badge?: string;
  image: string;
  inStock: boolean;
  oversized: boolean;
  bestseller: boolean;
  addedDaysAgo: number;
  slug: string;
}

export default function MyCouponsPage() {
  const router = useRouter();
  const { wishlist, addToCart, toggleWishlist, isWished, showToast } = useShop();
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [coupons, setCoupons] = useState<UserCoupon[]>([]);
  const [activeSection, setActiveSection] = useState<SectionId>('orders');
  const [filter, setFilter] = useState<'all' | 'available' | 'used' | 'expired'>('all');
  const [search, setSearch] = useState('');
  const [termsOpen, setTermsOpen] = useState(false);
  const [termsCoupon, setTermsCoupon] = useState<UserCoupon | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [featuredCopied, setFeaturedCopied] = useState(false);
  const [recommendedProducts, setRecommendedProducts] = useState<APIProduct[]>([]);
  const [isLoadingRecommendations, setIsLoadingRecommendations] = useState(true);
  const carouselRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  // Load data on mount
  useEffect(() => {
    setMounted(true);
    setProfile(loadProfile());
    setCoupons(loadUserCoupons());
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

  // Memoized filtered coupons
  const filteredCouponsList = filterCoupons(coupons, filter, search);
  const stats = getCouponStats(coupons);

  // Handle copy to clipboard
  const handleCopyCode = useCallback(
    (code: string, isFeatured = false) => {
      navigator.clipboard
        .writeText(code)
        .then(() => {
          if (isFeatured) {
            setFeaturedCopied(true);
            setTimeout(() => setFeaturedCopied(false), 1500);
          } else {
            setCopiedCode(code);
            setTimeout(() => setCopiedCode(null), 1500);
          }
          showToast(`Code ${code} copied to clipboard`);
        })
        .catch(() => {
          // Fallback for older browsers
          const textarea = document.createElement('textarea');
          textarea.value = code;
          document.body.appendChild(textarea);
          textarea.select();
          document.execCommand('copy');
          document.body.removeChild(textarea);
          if (isFeatured) {
            setFeaturedCopied(true);
            setTimeout(() => setFeaturedCopied(false), 1500);
          } else {
            setCopiedCode(code);
            setTimeout(() => setCopiedCode(null), 1500);
          }
          showToast(`Code ${code} copied`);
        });
    },
    [showToast],
  );

  // Handle using a coupon (mark as used)
  const handleUseCoupon = useCallback(
    (code: string) => {
      const ok = useCoupon(code);
      if (ok) {
        setCoupons(loadUserCoupons());
        showToast(`${code} marked as used`);
        // Navigate to checkout with coupon pre-applied
        router.push(`/checkout?coupon=${encodeURIComponent(code)}`);
      } else {
        showToast('Could not apply coupon');
      }
    },
    [router, showToast],
  );

  // Handle wishlist toggle
  const handleWishlist = useCallback(
    (productId: number) => {
      toggleWishlist(productId);
    },
    [toggleWishlist],
  );

  // Handle add to cart
  const handleAddToCart = useCallback(
    (product: APIProduct) => {
      addToCart(product.id, product.colors[0], { size: product.sizes.includes('M') ? 'M' : product.sizes[0] });
      showToast(`${product.name} added to bag`);
    },
    [addToCart, showToast],
  );

  // Scroll carousel
  const scrollCarousel = useCallback(
    (direction: number) => {
      if (!carouselRef.current) return;
      const cards = carouselRef.current.querySelectorAll('.mc-product');
      const firstCard = cards[0] as HTMLElement | null;
      if (!firstCard) return;
      const cardWidth = firstCard.offsetWidth;
      const gap = 16;
      const visible = Math.floor(carouselRef.current.offsetWidth / (cardWidth + gap));
      const maxScroll = carouselRef.current.scrollWidth - carouselRef.current.offsetWidth;
      const current = carouselRef.current.scrollLeft;
      const step = (cardWidth + gap) * visible;
      const next = Math.max(0, Math.min(maxScroll, current + direction * step));
      carouselRef.current.scrollTo({ left: next, behavior: 'smooth' });
    },
    [],
  );

  // Navigation handlers for sidebar
  const goToSection = (id: SectionId) => {
    if (id === 'orders') {
      router.push('/account/orders');
    } else if (id === 'profile') {
      router.push('/account#profile');
    } else if (id === 'addresses') {
      router.push('/account#addresses');
    } else if (id === 'payments') {
      router.push('/account/payment-methods');
    }
  };

  const handleAction = (key: ActionKey) => {
    if (key === 'notifications') {
      showToast('Notifications feature coming soon');
    } else if (key === 'help') {
      showToast('Support ticket opened. We\'ll reply within 24 hours.');
    } else if (key === 'logout') {
      showToast('Logged out (demo)');
    }
  };

  // Get the featured coupon (first available one, or first overall)
  const featuredCoupon = coupons.find(c => c.status === 'available') || coupons[0];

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
    <div className="mc-page">
      <div className="container">
        <div className="ac-layout mc-layout">
          {/* Account Sidebar */}
          <AccountSidebar
            profile={profile}
            wishlistCount={wishlist.length}
            couponCount={stats.available}
            active="orders"
            onSection={goToSection}
            onAction={handleAction}
          />

          {/* Main Content */}
          <main className="ac-main mc-main">
            {/* Breadcrumb */}
            <nav className="mc-breadcrumbs" aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              <span aria-hidden>\&#62;</span>
              <Link href="/account">My Account</Link>
              <span aria-hidden>\&#62;</span>
              <span aria-current="page">My Coupons</span>
            </nav>

            {/* Page Header */}
            <div className="mc-head">
              <h1>MY COUPONS</h1>
              <p>Discover exclusive rewards and save more on your favourite styles.</p>
            </div>

            {/* Coupon Statistics Cards */}
            <div className="mc-stats" role="region" aria-label="Coupon Statistics">
              <div className="mc-stat-card">
                <span className="mc-stat-value">{stats.total}</span>
                <span className="mc-stat-label">Total Coupons</span>
              </div>
              <div className="mc-stat-card">
                <span className="mc-stat-value">{stats.available}</span>
                <span className="mc-stat-label">Available</span>
              </div>
              <div className="mc-stat-card">
                <span className="mc-stat-value">{stats.used}</span>
                <span className="mc-stat-label">Used</span>
              </div>
              <div className="mc-stat-card">
                <span className="mc-stat-value">{stats.expired}</span>
                <span className="mc-stat-label">Expired</span>
              </div>
            </div>

            {/* Search & Filter Tabs */}
            <div className="mc-toolbar">
              <div className="mc-search">
                <Search className="mc-search-icon" aria-hidden />
                <input
                  type="text"
                  placeholder="Search by code or offer name..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="mc-search-input"
                  aria-label="Search coupons"
                />
              </div>
              <div className="mc-tabs" role="tablist" aria-label="Coupon filters">
                <button
                  role="tab"
                  aria-selected={filter === 'all'}
                  className={`mc-tab ${filter === 'all' ? 'is-active' : ''}`}
                  onClick={() => setFilter('all')}
                >
                  All Coupons <span className="mc-tab-count">({stats.total})</span>
                </button>
                <button
                  role="tab"
                  aria-selected={filter === 'available'}
                  className={`mc-tab ${filter === 'available' ? 'is-active' : ''}`}
                  onClick={() => setFilter('available')}
                >
                  Available <span className="mc-tab-count">({stats.available})</span>
                </button>
                <button
                  role="tab"
                  aria-selected={filter === 'used'}
                  className={`mc-tab ${filter === 'used' ? 'is-active' : ''}`}
                  onClick={() => setFilter('used')}
                >
                  Used <span className="mc-tab-count">({stats.used})</span>
                </button>
                <button
                  role="tab"
                  aria-selected={filter === 'expired'}
                  className={`mc-tab ${filter === 'expired' ? 'is-active' : ''}`}
                  onClick={() => setFilter('expired')}
                >
                  Expired <span className="mc-tab-count">({stats.expired})</span>
                </button>
              </div>
            </div>

            {/* Featured Coupon */}
            {featuredCoupon && (
              <section className="mc-featured" aria-labelledby="featured-title">
                <div className="mc-featured-inner">
                  <div className="mc-featured-content">
                    <span className="mc-featured-badge">FEATURED OFFER</span>
                    <h2 id="featured-title" className="mc-featured-title">
                      {featuredCoupon.label}
                    </h2>
                    <p className="mc-featured-desc">{featuredCoupon.description}</p>
                    <div className="mc-featured-meta">
                      <div className="mc-featured-meta-item">
                        <Tag size={14} aria-hidden />
                        <span>Coupon Code: <strong>{featuredCoupon.code}</strong></span>
                      </div>
                      <div className="mc-featured-meta-item">
                        <span>Min. Order: <strong>{featuredCoupon.minOrder}</strong></span>
                      </div>
                      <div className="mc-featured-meta-item">
                        <span>Max Discount: <strong>{featuredCoupon.maxDiscount ? formatPrice(featuredCoupon.maxDiscount) : 'N/A'}</strong></span>
                      </div>
                      <div className="mc-featured-meta-item">
                        <span>Valid Until: <strong>{featuredCoupon.validUntil}</strong></span>
                      </div>
                    </div>
                    <div className="mc-featured-actions">
                      <button
                        className={`mc-btn-copy ${featuredCopied ? 'copied' : ''}`}
                        onClick={() => handleCopyCode(featuredCoupon.code, true)}
                        aria-label={featuredCopied ? 'Copied!' : `Copy ${featuredCoupon.code}`}
                      >
                        {featuredCopied ? (
                          <>
                            <Check size={16} aria-hidden /> Copied!
                          </>
                        ) : (
                          <>
                            <Copy size={16} aria-hidden /> Copy Code
                          </>
                        )}
                      </button>
                      {featuredCoupon.status === 'available' && (
                        <button
                          className="mc-btn-use"
                          onClick={() => handleUseCoupon(featuredCoupon.code)}
                        >
                          Use Now
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="mc-featured-visual" aria-hidden>
                    <div className="mc-featured-shape" />
                  </div>
                </div>
              </section>
            )}

            {/* Coupon Cards Grid */}
            <section className="mc-grid-section" aria-labelledby="coupons-title">
              <h2 id="coupons-title" className="mc-section-title">
                {filter === 'all' ? 'All Coupons' : filter.charAt(0).toUpperCase() + filter.slice(1)} Coupons
              </h2>
              {filteredCouponsList.length === 0 ? (
                <div className="mc-empty">
                  <Ticket size={48} aria-hidden />
                  <p><strong>No coupons found.</strong></p>
                  <p className="muted">Try adjusting your filters or search term.</p>
                </div>
              ) : (
                <div className="mc-grid" role="list">
                  {filteredCouponsList.map((coupon) => (
                    <article key={coupon.code} className={`mc-card ${coupon.status}`} role="listitem">
                      <div className="mc-card-inner">
                        {/* Status badge */}
                        <div className="mc-card-status">
                          <span className={`mc-status-badge mc-status-${coupon.status}`}>
                            {coupon.status === 'available' && <Ticket size={12} aria-hidden />}
                            {coupon.status.charAt(0).toUpperCase() + coupon.status.slice(1)}
                          </span>
                          <span className="mc-card-badge">{coupon.badge}</span>
                        </div>

                        {/* Discount & Code */}
                        <div className="mc-card-header">
                          <div className="mc-discount">{coupon.label}</div>
                          <div className="mc-code-section">
                            <span className="mc-code">{coupon.code}</span>
                            <button
                              className={`mc-btn-copy ${copiedCode === coupon.code ? 'copied' : ''}`}
                              onClick={() => handleCopyCode(coupon.code)}
                              aria-label={copiedCode === coupon.code ? 'Copied!' : `Copy ${coupon.code}`}
                            >
                              {copiedCode === coupon.code ? (
                                <>
                                  <Check size={14} aria-hidden /> Copied
                                </>
                              ) : (
                                <>
                                  <Copy size={14} aria-hidden /> Copy
                                </>
                              )}
                            </button>
                          </div>
                        </div>

                        {/* Details */}
                        <div className="mc-card-details">
                          <p className="mc-card-desc">{coupon.description}</p>
                          <dl className="mc-card-meta">
                            <div>
                              <dt>Minimum Order</dt>
                              <dd>{coupon.minOrder}</dd>
                            </div>
                            <div>
                              <dt>Maximum Discount</dt>
                              <dd>{coupon.maxDiscount ? formatPrice(coupon.maxDiscount) : 'No limit'}</dd>
                            </div>
                            <div>
                              <dt>Validity</dt>
                              <dd>{coupon.validUntil}</dd>
                            </div>
                            <div>
                              <dt>Applicable On</dt>
                              <dd>{coupon.applicableOn}</dd>
                            </div>
                          </dl>
                        </div>

                        {/* Actions */}
                        <div className="mc-card-actions">
                          {coupon.status === 'available' && (
                            <button
                              className="mc-btn-use"
                              onClick={() => handleUseCoupon(coupon.code)}
                            >
                              Use Now
                            </button>
                          )}
                          <button
                            className="mc-btn-terms"
                            onClick={() => {
                              setTermsCoupon(coupon);
                              setTermsOpen(true);
                            }}
                          >
                            Terms & Conditions
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            {/* How to Use Coupons */}
            <section className="mc-howto" aria-labelledby="howto-title">
              <h2 id="howto-title" className="mc-section-title">How to Use Coupons</h2>
              <div className="mc-steps">
                <div className="mc-step">
                  <span className="mc-step-number">01</span>
                  <div className="mc-step-content">
                    <h3>Choose Your Products</h3>
                    <p>Browse and add your favourite VYRO products to the bag.</p>
                  </div>
                </div>
                <div className="mc-step">
                  <span className="mc-step-number">02</span>
                  <div className="mc-step-content">
                    <h3>Copy a Coupon Code</h3>
                    <p>Select an eligible coupon and copy the code using the copy button.</p>
                  </div>
                </div>
                <div className="mc-step">
                  <span className="mc-step-number">03</span>
                  <div className="mc-step-content">
                    <h3>Apply at Checkout</h3>
                    <p>Paste the code at checkout and enjoy your discount instantly.</p>
                  </div>
                </div>
              </div>
            </section>

            {/* Recommended Products Carousel */}
            <section className="mc-recommend" aria-labelledby="recommend-title">
              <div className="mc-rec-head">
                <h2 id="recommend-title">YOU MAY ALSO LIKE</h2>
                <Link href="/#collection" className="mc-rec-view-all">
                  View All →
                </Link>
              </div>
              <div className="mc-scroll">
                <button
                  className="mc-btn-scroll mc-btn-prev"
                  onClick={() => scrollCarousel(-1)}
                  aria-label="Scroll previous"
                  disabled={!carouselRef.current || carouselRef.current.scrollLeft === 0}
                >
                  <ChevronDown size={20} aria-hidden style={{ transform: 'rotate(-90deg)' }} />
                </button>
                <div className="mc-carousel" ref={carouselRef} role="list">
                  {isLoadingRecommendations ? (
                    [1, 2, 3, 4, 5, 6].map((i) => (
                      <div key={i} className="mc-product skeleton" />
                    ))
                  ) : recommendedProducts.length === 0 ? (
                    <p className="mc-empty-products">No products available yet.</p>
                  ) : (
                    recommendedProducts.map((product) => {
                      const wished = isWished(product.id);
                      return (
                        <article key={product.id} className="mc-product" role="listitem">
                          <div className="mc-product-media">
                            <img src={product.image} alt={product.name} loading="lazy" />
                            {product.badge && (
                              <span className={`mc-product-badge mc-badge-${product.badge.toLowerCase()}`}>
                                {product.badge}
                              </span>
                            )}
                            <button
                              type="button"
                              className={`mc-wish ${wished ? 'is-on' : ''}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleWishlist(product.id);
                              }}
                              aria-label={wished ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
                              aria-pressed={wished}
                            >
                              <svg width="18" height="18" viewBox="0 0 24 24" fill={wished ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                              </svg>
                            </button>
                          </div>
                          <div className="mc-product-info">
                            <h3 className="mc-product-title">{product.name}</h3>
                            <div className="mc-product-price">
                              <strong>{formatPrice(product.price)}</strong>
                              {product.originalPrice > product.price && (
                                <>
                                  <span>{formatPrice(product.originalPrice)}</span>
                                  <span className="mc-product-off">{product.discount}% OFF</span>
                                </>
                              )}
                            </div>
                            <div className="mc-product-rating">
                              <Star size={14} fill="currentColor" aria-hidden />
                              <span>{product.rating}</span>
                              <span className="muted">({product.reviews})</span>
                            </div>
                            <button
                              className="mc-btn-add-cart"
                              onClick={() => handleAddToCart(product)}
                              disabled={!product.inStock}
                            >
                              {product.inStock ? 'Add to Cart' : 'Sold Out'}
                            </button>
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>
                <button
                  className="mc-btn-scroll mc-btn-next"
                  onClick={() => scrollCarousel(1)}
                  aria-label="Scroll next"
                  disabled={!carouselRef.current || carouselRef.current.scrollLeft + carouselRef.current.offsetWidth >= carouselRef.current.scrollWidth - 1}
                >
                  <ChevronDown size={20} aria-hidden style={{ transform: 'rotate(90deg)' }} />
                </button>
              </div>
            </section>
          </main>
        </div>
      </div>

      {/* Terms & Conditions Modal */}
      <Modal
        open={termsOpen}
        onClose={() => setTermsOpen(false)}
        title={termsCoupon ? `${termsCoupon.code} — Terms & Conditions` : 'Terms & Conditions'}
        size="md"
      >
        {termsCoupon && (
          <div className="mc-terms-content">
            <p>{termsCoupon.terms}</p>
            <div className="mc-terms-meta">
              <p><strong>Coupon Code:</strong> {termsCoupon.code}</p>
              <p><strong>Offer:</strong> {termsCoupon.label}</p>
              <p><strong>Minimum Order:</strong> {termsCoupon.minOrder}</p>
              <p><strong>Valid Until:</strong> {termsCoupon.validUntil}</p>
              <p><strong>Applicable On:</strong> {termsCoupon.applicableOn}</p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}