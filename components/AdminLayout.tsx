'use client';

import { usePathname } from 'next/navigation';
import { ReactNode, useState } from 'react';
import Link from 'next/link';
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
  Menu,
  X,
} from 'lucide-react';
import styles from '@/components/AdminDashboard.module.css';

const SIDEBAR_ITEMS = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, href: '/admin' },
  { key: 'products', label: 'Products', icon: Package, href: '/admin/products' },
  { key: 'categories', label: 'Categories', icon: Tags, href: '/admin/categories' },
  { key: 'orders', label: 'Orders', icon: ShoppingCart, href: '/admin/orders' },
  { key: 'customers', label: 'Customers', icon: Users, href: '/admin/customers' },
  { key: 'inventory', label: 'Inventory', icon: PackageCheck, href: '/admin/inventory' },
  { key: 'coupons', label: 'Coupons', icon: Ticket, href: '/admin/coupons' },
  { key: 'analytics', label: 'Analytics', icon: BarChart3, href: '/admin/analytics' },
  { key: 'marketing', label: 'Marketing & CMS', icon: Megaphone, href: '/admin/marketing' },
  { key: 'reviews', label: 'Reviews', icon: Star, href: '/admin/reviews' },
  { key: 'support', label: 'Support', icon: Headset, href: '/admin/support' },
  { key: 'staff', label: 'Staff & Roles', icon: ShieldCheck, href: '/admin/staff' },
  { key: 'settings', label: 'Settings', icon: Settings, href: '/admin/settings' },
];

interface AdminLayoutProps {
  children: ReactNode;
  pageTitle?: string;
  pageDescription?: string;
}

export default function AdminLayout({ children, pageTitle, pageDescription }: AdminLayoutProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Determine active sidebar item based on pathname
  const routeBase = pathname.replace(/\/admin(?:\/|$)/, '') || 'dashboard';
  const activeItem = SIDEBAR_ITEMS.find((item) => item.key === routeBase)?.key || 'dashboard';

  return (
    <div className={styles.shell}>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div className={styles.overlay} onClick={() => setMobileOpen(false)} aria-hidden />
      )}

      {/* Sidebar */}
      <aside className={`${styles.sidebar} ${mobileOpen ? styles.sidebarOpen : ''}`}>
        <div className={styles.sidebarHeader}>
          <span className={styles.logo}>VYRO<sup>®</sup></span>
          <p className={styles.sidebarSubtitle}>Admin Command Center</p>
        </div>

        <nav className={styles.sidebarNav} aria-label="Main navigation">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeItem === item.key;
            return (
              <Link
                key={item.key}
                href={item.href}
                className={`${styles.navItem} ${isActive ? styles.navItemActive : ''}`}
                onClick={() => setMobileOpen(false)}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon size={18} className={styles.navIcon} />
                <span className={styles.navLabel}>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className={styles.sidebarBottom}>
          <div className={styles.bottomBrand}>
            <p className={styles.bottomBrandTitle}>VYRO Streetwear Control</p>
            <p className={styles.bottomBrandSub}>Manage. Analyze. Grow.</p>
          </div>

          <div className={styles.userProfile}>
            <div className={styles.avatarFallback}>JS</div>
            <div className={styles.userInfo}>
              <p className={styles.userName}>Jitendra S.</p>
              <p className={styles.userRole}>Super Admin</p>
            </div>
          </div>

          <a
            href="/admin/logout"
            className={styles.logoutBtn}
            aria-label="Logout"
          >
            <LogOut size={16} className={styles.navIcon} />
            <span className={styles.navLabel}>Logout</span>
          </a>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className={styles.main}>
        {/* Header */}
        <header className={styles.header}>
          <div className={styles.headerRow}>
            <div className={styles.headerLeft}>
              <button
                type="button"
                className={styles.mobileMenuBtn}
                aria-label="Toggle sidebar"
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen(true)}
              >
                <Menu size={22} />
              </button>

              <div className={styles.headerText}>
                <h1 className={styles.pageTitle}>{pageTitle || 'Dashboard'}</h1>
                {pageDescription && (
                  <p className={styles.welcomeText}>{pageDescription}</p>
                )}
              </div>
            </div>

            <div className={styles.headerCenter}>
              <div className={styles.searchWrapper}>
                <svg
                  width={16}
                  height={16}
                  className={styles.searchIcon}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="M21 21l-4.35-4.35" />
                </svg>
                <input
                  type="search"
                  className={styles.searchInput}
                  placeholder="Search products, orders, customers..."
                  aria-label="Search"
                />
                <kbd className={styles.kbd}>Ctrl K</kbd>
              </div>
            </div>

            <div className={styles.headerRight}>
              <button
                type="button"
                className={styles.notificationBtn}
                aria-label="Notifications"
              >
                <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
                <span className={styles.notifDot} />
              </button>

              <div className={styles.userDropdown}>
                <div className={styles.avatarFallback}>JS</div>
                <div className={styles.userDropdownInfo}>
                  <p className={styles.dropdownName}>Jitendra S.</p>
                  <p className={styles.dropdownRole}>Super Admin</p>
                  <span className={styles.dropdownArrow}>▼</span>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className={styles.content}>
          {children}
        </div>

        {/* Footer */}
        <footer className={styles.footer}>
          <div className={styles.footerInner}>
            <p className={styles.footerBrand}>
              <span className={styles.logo}>VYRO</span>
              Admin Dashboard
            </p>
            <p className={styles.footerCopy}>© 2026 VYRO. All rights reserved.</p>
          </div>
        </footer>
      </div>
    </div>
  );
}