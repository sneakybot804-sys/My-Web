'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  Tags,
  ShoppingCart,
  Users,
  PackageCheck,
  Ticket,
  BarChart3,
  Megaphone,
  Star,
  Headset,
  ShieldCheck,
  Settings,
  LogOut,
  Bell,
  Calendar,
  Search,
  Plus,
  Boxes,
  Menu,
  X,
  ArrowUpRight,
  TrendingUp,
} from 'lucide-react';
import { useOrderData } from '@/lib/useOrderData';
import { useProductData } from '@/lib/useProductData';
import styles from '@/components/AdminDashboard.module.css';

const SIDEBAR_ITEMS = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'products', label: 'Products', icon: Package },
  { key: 'categories', label: 'Categories', icon: Tags },
  { key: 'orders', label: 'Orders', icon: ShoppingCart },
  { key: 'customers', label: 'Customers', icon: Users },
  { key: 'inventory', label: 'Inventory', icon: PackageCheck },
  { key: 'coupons', label: 'Coupons', icon: Ticket },
  { key: 'analytics', label: 'Analytics', icon: BarChart3 },
  { key: 'marketing', label: 'Marketing & CMS', icon: Megaphone },
  { key: 'reviews', label: 'Reviews', icon: Star },
  { key: 'support', label: 'Support', icon: Headset },
  { key: 'staff', label: 'Staff & Roles', icon: ShieldCheck },
  { key: 'settings', label: 'Settings', icon: Settings },
];

const DATE_RANGES = [
  'Today',
  'Last 7 Days',
  'Last 30 Days',
  'This Month',
  'This Year',
  'Custom Range',
];

const formatCurrency = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function statusClass(status: string | undefined): string {
  switch (status) {
    case 'processing':
    case 'packed':
    case 'confirmed':
      return styles.badgeProcessing;
    case 'shipped':
    case 'out_for_delivery':
      return styles.badgeShipped;
    case 'delivered':
    case 'returned':
      return styles.badgeDelivered;
    case 'cancelled':
    case 'returned':
      return styles.badgeCancelled;
    default:
      return styles.badgeDefault;
  }
}

function statusLabel(status: string | undefined): string {
  if (!status) return 'Processing';
  return status
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export default function AdminDashboard() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dateRange, setDateRange] = useState('Last 30 Days');
  const [chartMode, setChartMode] = useState<'revenue' | 'orders'>('revenue');

  // Determine active sidebar item based on pathname
  // Strip /admin and any trailing slash, exact match for dashboard on /admin
  const routeBase = pathname.replace(/\/admin(?:\/|$)/, '') || 'dashboard';
  const activeItem = SIDEBAR_ITEMS.find((item) => item.key === routeBase)?.key || 'dashboard';

  const { orders, loading: ordersLoading } = useOrderData();
  const { products, loading: productsLoading } = useProductData();

  // Real metrics derived from demo data
  const totalRevenue = useMemo(
    () => orders.reduce((sum, o) => sum + (o.totals?.total ?? 0), 0),
    [orders],
  );
  const totalOrders = orders.length;
  const totalProducts = products.length;

  // Distinct customers from order contact data
  const totalCustomers = useMemo(() => {
    const set = new Set<string>();
    for (const o of orders) {
      if (o.contact?.mobile) set.add(o.contact.mobile);
    }
    return set.size;
  }, [orders]);

  // Top selling products - aggregated from order items
  const topSelling = useMemo(() => {
    const map = new Map<number, { id: number; name: string; image: string; units: number; revenue: number; price: number }>();
    for (const order of orders) {
      for (const item of order.items ?? []) {
        const existing = map.get(item.productId);
        if (existing) {
          existing.units += item.qty;
          existing.revenue += item.price * item.qty;
        } else {
          map.set(item.productId, {
            id: item.productId,
            name: item.name,
            image: item.image,
            units: item.qty,
            revenue: item.price * item.qty,
            price: item.price,
          });
        }
      }
    }
    return [...map.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 3);
  }, [orders]);

  const lowStock = useMemo(
    () => products.filter((p) => p.inStock === false).slice(0, 3),
    [products],
  );

  const recentOrders = orders.slice(0, 5);

  const chartLoading = ordersLoading;

  return (
    <div className={styles.dashboardContent}>
      {/* KPI cards */}
      <section className={styles.kpiGrid} aria-label="Key metrics">
        <article className={styles.kpiCard}>
          <div className={styles.kpiTop}>
            <span className={styles.kpiIcon} aria-hidden>
              <TrendingUp size={20} />
            </span>
            <span className={styles.kpiLabel}>Total Revenue</span>
          </div>
          <p className={styles.kpiValue}>
            {ordersLoading ? '--' : formatCurrency(totalRevenue)}
          </p>
          <p className={styles.kpiFoot}>
            <span className={styles.kpiUp}>
              <ArrowUpRight size={13} /> Revenue
            </span>
            <span className={styles.kpiMuted}>from {totalOrders} orders</span>
          </p>
        </article>

        <article className={styles.kpiCard}>
          <div className={styles.kpiTop}>
            <span className={styles.kpiIcon} aria-hidden>
              <ShoppingCart size={20} />
            </span>
            <span className={styles.kpiLabel}>Total Orders</span>
          </div>
          <p className={styles.kpiValue}>{ordersLoading ? '--' : totalOrders}</p>
          <p className={styles.kpiFoot}>
            <span className={styles.kpiUp}>
              <ArrowUpRight size={13} /> Orders
            </span>
            <span className={styles.kpiMuted}>recorded</span>
          </p>
        </article>

        <article className={styles.kpiCard}>
          <div className={styles.kpiTop}>
            <span className={styles.kpiIcon} aria-hidden>
              <Boxes size={20} />
            </span>
            <span className={styles.kpiLabel}>Total Products</span>
          </div>
          <p className={styles.kpiValue}>
            {ordersLoading ? '--' : totalProducts}
          </p>
          <p className={styles.kpiFoot}>
            <span className={styles.kpiUp}>
              <Users size={13} /> Products
            </span>
            <span className={styles.kpiMuted}>in catalog</span>
          </p>
        </article>

        <article className={styles.kpiCard}>
          <div className={styles.kpiTop}>
            <span className={styles.kpiIcon} aria-hidden>
              <Users size={20} />
            </span>
            <span className={styles.kpiLabel}>Total Customers</span>
          </div>
          <p className={styles.kpiValue}>{ordersLoading ? '--' : totalCustomers}</p>
          <p className={styles.kpiFoot}>
            <span className={styles.kpiUp}>
              <Users size={13} /> Customers
            </span>
            <span className={styles.kpiMuted}>from orders</span>
          </p>
        </article>
      </section>

      {/* Sales overview + quick actions */}
      <div className={styles.midGrid}>
        <section className={styles.card}>
          <div className={styles.cardHeader}>
            <div className={styles.cardTitleWrapper}>
              <h2 className={styles.cardTitle}>Sales Overview</h2>
              <p className={styles.cardSubtitle}>
                Revenue and orders performance over time.
              </p>
            </div>
            <div className={styles.chartToggle}>
              <button className={`${styles.toggle} ${chartMode === 'revenue' ? styles.toggleActive : ''}`}>
                Revenue
              </button>
              <button className={`${styles.toggle} ${chartMode === 'orders' ? styles.toggleActive : ''}`}>
                Orders
              </button>
            </div>
          </div>

          <div className={styles.chartWrapper}>
            {ordersLoading ? (
              <div className={styles.chartEmpty}>Loading chart…</div>
            ) : orders.length > 0 ? (
              <div className={styles.chartArea}>
                <div className={styles.yAxis}>
                  <div>₹25K</div>
                  <div>₹20K</div>
                  <div>₹15K</div>
                  <div>₹10K</div>
                  <div>₹5K</div>
                  <div>₹0</div>
                </div>
                <div className={styles.xAxis}>
                  <div>Nov 1</div>
                  <div>Nov 4</div>
                  <div>Nov 7</div>
                  <div>Nov 10</div>
                  <div>Nov 13</div>
                  <div>Nov 16</div>
                  <div>Nov 19</div>
                  <div>Nov 22</div>
                  <div>Nov 25</div>
                  <div>Nov 28</div>
                  <div>Nov 30</div>
                </div>
              </div>
            ) : (
              <div className={styles.chartPlaceholder}>
                <Search size={32} className={styles.chartPlaceholderIcon} />
                <h3 className={styles.chartPlaceholderTitle}>No sales data</h3>
                <p className={styles.chartPlaceholderHint}>
                  Connect your store or add orders to see sales performance.
                </p>
              </div>
            )}
          </div>
        </section>

        <section className={styles.card}>
          <div className={styles.cardHead}>
            <div>
              <h2 className={styles.cardTitle}>Quick Actions</h2>
              <p className={styles.cardSubtitle}>
                Common tasks for faster store management.
              </p>
            </div>
          </div>

          <div className={styles.quickGrid}>
            <button type="button" className={`${styles.quickCard} ${styles.quickDisabled}`} disabled title="Products management comes in the next phase">
              <span className={styles.quickIcon}><Plus size={22} /></span>
              <span className={styles.quickTitle}>Add New Product</span>
              <span className={styles.quickDesc}>Create &amp; publish product</span>
            </button>
            <button type="button" className={`${styles.quickCard} ${styles.quickDisabled}`} disabled title="Orders management comes in the next phase">
              <span className={styles.quickIcon}><ShoppingCart size={22} /></span>
              <span className={styles.quickTitle}>View Orders</span>
              <span className={styles.quickDesc}>Manage customer orders</span>
            </button>
            <button type="button" className={`${styles.quickCard} ${styles.quickDisabled}`} disabled title="Inventory management comes in the next phase">
              <span className={styles.quickIcon}><PackageCheck size={22} /></span>
              <span className={styles.quickTitle}>Manage Inventory</span>
              <span className={styles.quickDesc}>Update stock &amp; variants</span>
            </button>
            <button type="button" className={`${styles.quickCard} ${styles.quickDisabled}`} disabled title="Coupons management comes in the next phase">
              <span className={styles.quickIcon}><Ticket size={22} /></span>
              <span className={styles.quickTitle}>Create Coupon</span>
              <span className={styles.quickDesc}>Run offers &amp; discounts</span>
            </button>
          </div>
        </section>

        <section className={styles.card}>
          <div className={styles.cardHead}>
            <div>
              <h2 className={styles.cardTitle}>Recent Orders</h2>
              <p className={styles.cardSubtitle}>Latest orders from your store.</p>
            </div>
            <Link href="/account/orders" className={styles.viewAllLink}>
              View All Orders →
            </Link>
          </div>

          <div className={styles.tableWrap}>
            {ordersLoading ? (
              <p className={styles.empty}>Loading orders…</p>
            ) : recentOrders.length > 0 ? (
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Date</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td className={styles.orderId}>{order.id}</td>
                      <td>{order.address?.fullName ?? order.contact?.mobile ?? '—'}</td>
                      <td className={styles.muted}>{formatDate(order.createdAt)}</td>
                      <td className={styles.amount}>{formatCurrency(order.totals?.total ?? 0)}</td>
                      <td>
                        <span className={`${styles.badge} ${statusClass(order.status)}`}>
                          {statusLabel(order.status)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className={styles.emptyCell}>
                No orders yet.
              </div>
            )}
          </div>
        </section>

        <section className={styles.card}>
          <div className={styles.cardHead}>
            <div>
              <h2 className={styles.cardTitle}>Top Selling Products</h2>
              <p className={styles.cardSubtitle}>Best performing products this period.</p>
            </div>
            <Link href="#" className={styles.viewAllLink}>
              View All →
            </Link>
          </div>

          <div className={styles.productList}>
            {ordersLoading ? (
              <p className={styles.empty}>Loading…</p>
            ) : topSelling.length === 0 ? (
              <p className={styles.empty}>No sales data available yet.</p>
            ) : (
              topSelling.map((p) => (
                <div key={p.id} className={styles.listRow}>
                  <span className={styles.thumb}>
                    <img
                      src={p.image}
                      alt={p.name}
                      className={styles.productThumb}
                      loading="lazy"
                    />
                    <div className={styles.listInfo}>
                      <span className={styles.listName}>{p.name}</span>
                      <span className={styles.listMeta}>{p.units} sold</span>
                    </div>
                    <span className={styles.listValue}>{formatCurrency(p.price)}</span>
                  </span>
                </div>
              ))
            )}
          </div>
        </section>

        <section className={styles.card}>
          <div className={styles.cardHead}>
            <div>
              <h2 className={styles.cardTitle}>Low Stock Alerts</h2>
              <p className={styles.cardSubtitle}>Products that need restocking soon.</p>
            </div>
          </div>

          <div className={styles.list}>
            {products.length > 0 ? (
              products.slice(0, 3).map((p) => {
                // Deterministic demo stock based on product ID to avoid hydration mismatch
                const demoStock = p.inStock ? ((p.id * 7) % 6) + 1 : 0;
                return (
                  <div key={p.id} className={styles.listRow}>
                    <span className={styles.thumb}>
                      <img
                        src={p.image}
                        alt={p.name}
                        className={styles.productThumb}
                        loading="lazy"
                      />
                      <div className={styles.listInfo}>
                        <span className={styles.listName}>{p.name}</span>
                        <span className={styles.listMeta}>Size: {p.sizes.join(', ')}</span>
                      </div>
                      <span className={styles.stockBadge}>{p.inStock ? `${demoStock} left` : 'Out of stock'}</span>
                    </span>
                  </div>
                );
              })
            ) : (
              <div className={styles.emptyCell}>
                All products are sufficiently stocked.
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}