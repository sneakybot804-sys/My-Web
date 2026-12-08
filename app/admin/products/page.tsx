'use client';

import { Fragment, useMemo, useState, useCallback } from 'react';
import Link from 'next/link';
import {
  Package,
  Search,
  Filter,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Check,
  CheckSquare,
  Square,
  MinusSquare,
  Trash2,
  Download,
  MoreVertical,
  Eye,
  Edit,
  AlertTriangle,
  X,
  Loader2,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { useProductData } from '@/lib/useProductData';
import { Product, CATEGORIES, GENDERS, Badge, formatPrice } from '@/data/products';
import SmartImage from '@/components/SmartImage';
import styles from './ProductsPage.module.css';

// ─── Types ──────────────────────────────────────────────────────────────
type SortDirection = 'asc' | 'desc' | null;
type SortColumn = keyof Product | 'variants' | null;

interface ProductWithStatus extends Product {
  status: 'active' | 'draft' | 'out-of-stock';
  variantsCount: number;
}

const STATUSES = ['active', 'draft', 'out-of-stock'] as const;
type StatusFilter = 'all' | 'active' | 'draft' | 'out-of-stock';

const SORTABLE_COLUMNS: { key: SortColumn; label: string }[] = [
  { key: 'name', label: 'Product' },
  { key: 'category', label: 'Category' },
  { key: 'gender', label: 'Gender' },
  { key: 'badge', label: 'Badge' },
  { key: 'inStock', label: 'Stock' },
  { key: 'price', label: 'Price' },
  { key: 'variants', label: 'Variants' },
  { key: 'addedDaysAgo', label: 'Added' },
];

// Checkbox + 8 sortable columns + Status + Actions
const TOTAL_COLUMNS = SORTABLE_COLUMNS.length + 3;

// ─── Utility Functions ──────────────────────────────────────────────────
function getStatus(product: Product): 'active' | 'draft' | 'out-of-stock' {
  if (!product.inStock) return 'out-of-stock';
  if (product.bestseller || product.badge === 'BESTSELLER' || product.badge === 'NEW') return 'active';
  return 'draft';
}

function getStatusLabel(status: string): string {
  switch (status) {
    case 'active': return 'Active';
    case 'draft': return 'Draft';
    case 'out-of-stock': return 'Out of Stock';
    default: return status;
  }
}

function getStatusClass(status: string, styles: any): string {
  switch (status) {
    case 'active': return styles.badgeActive;
    case 'draft': return styles.badgeDraft;
    case 'out-of-stock': return styles.badgeOutOfStock;
    default: return styles.badgeDefault;
  }
}

function getBadgeLabel(badge?: Badge): string {
  if (!badge) return '—';
  return badge;
}

function getBadgeClass(styles: any, badge?: Badge): string {
  if (!badge) return styles.badgeNone;
  switch (badge) {
    case 'NEW': return styles.badgeNew;
    case 'BESTSELLER': return styles.badgeBestseller;
    case 'SALE': return styles.badgeSale;
    default: return styles.badgeNone;
  }
}

function formatAddedDate(daysAgo: number): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

// ─── Component ─────────────────────────────────────────────────────────
export default function ProductsPage() {
  const { products: rawProducts, loading, error, refetch } = useProductData();

  // Transform products with computed status and variants
  const products = useMemo((): ProductWithStatus[] => {
    return rawProducts.map((p) => ({
      ...p,
      status: getStatus(p),
      variantsCount: p.sizes.length * p.colors.length,
    }));
  }, [rawProducts]);

  // ─── State ────────────────────────────────────────────────────────────
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [genderFilter, setGenderFilter] = useState<string>('all');
  const [sortColumn, setSortColumn] = useState<SortColumn>('addedDaysAgo');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [selectAllPages, setSelectAllPages] = useState(false);

  // ─── Derived Data ────────────────────────────────────────────────────
  const filteredProducts = useMemo(() => {
    let result = [...products];

    // Search
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.category.toLowerCase().includes(query) ||
          p.gender.toLowerCase().includes(query) ||
          (p.badge?.toLowerCase().includes(query) ?? false)
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      result = result.filter((p) => p.status === statusFilter);
    }

    // Category filter
    if (categoryFilter !== 'all') {
      result = result.filter((p) => p.category === categoryFilter);
    }

    // Gender filter
    if (genderFilter !== 'all') {
      result = result.filter((p) => p.gender === genderFilter);
    }

    // Sort
    if (sortColumn && sortDirection) {
      result.sort((a, b) => {
        let aVal: any = a[sortColumn as keyof Product];
        let bVal: any = b[sortColumn as keyof Product];

        // Handle computed columns
        if (sortColumn === 'variants') {
          aVal = a.variantsCount;
          bVal = b.variantsCount;
        }

        if (aVal === undefined || aVal === null) aVal = '';
        if (bVal === undefined || bVal === null) bVal = '';

        if (typeof aVal === 'string' && typeof bVal === 'string') {
          aVal = aVal.toLowerCase();
          bVal = bVal.toLowerCase();
        }

        if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [products, searchQuery, statusFilter, categoryFilter, genderFilter, sortColumn, sortDirection]);

  // Pagination
  const totalPages = Math.ceil(filteredProducts.length / pageSize) || 1;
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredProducts.slice(start, start + pageSize);
  }, [filteredProducts, currentPage, pageSize]);

  // Selection logic
  const allFilteredIds = useMemo(() => new Set(filteredProducts.map((p) => p.id)), [filteredProducts]);
  const allPageIds = useMemo(() => new Set(paginatedProducts.map((p) => p.id)), [paginatedProducts]);

  const isAllSelected = selectAllPages
    ? filteredProducts.length > 0 && allFilteredIds.size === selectedIds.size
    : paginatedProducts.length > 0 && allPageIds.size === selectedIds.size;

  const isIndeterminate = selectAllPages
    ? selectedIds.size > 0 && selectedIds.size < allFilteredIds.size
    : selectedIds.size > 0 && selectedIds.size < allPageIds.size;

  // KPI Calculations
  const kpiData = useMemo(() => ({
    total: products.length,
    active: products.filter((p) => p.status === 'active').length,
    draft: products.filter((p) => p.status === 'draft').length,
    lowStock: products.filter((p) => p.status === 'out-of-stock').length,
  }), [products]);

  // ─── Handlers ────────────────────────────────────────────────────────
  const handleSort = useCallback((column: SortColumn) => {
    if (sortColumn === column) {
      if (sortDirection === 'asc') setSortDirection('desc');
      else if (sortDirection === 'desc') setSortDirection(null);
      else setSortDirection('asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  }, [sortColumn, sortDirection]);

  const handleSelectAll = useCallback(() => {
    if (selectAllPages) {
      if (isAllSelected) {
        setSelectedIds(new Set());
        setSelectAllPages(false);
      } else {
        setSelectedIds(allFilteredIds);
      }
    } else {
      if (isAllSelected) {
        setSelectedIds(new Set());
      } else {
        setSelectedIds(allPageIds);
        setSelectAllPages(true);
      }
    }
  }, [selectAllPages, isAllSelected, allFilteredIds, allPageIds]);

  const handleSelectOne = useCallback((id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      setSelectAllPages(false);
      return next;
    });
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedIds(new Set());
    setSelectAllPages(false);
  }, []);

  // Delete products (single or bulk)
  const handleDelete = useCallback(async (ids: number[]) => {
    if (ids.length === 0) return;

    // Check for protected product
    if (ids.includes(44)) {
      alert('Product ID 44 is protected and cannot be deleted');
      return;
    }

    if (!confirm(`Delete ${ids.length} product(s)? This action cannot be undone.`)) {
      return;
    }

    try {
      const idsParam = ids.join(',');
      const response = await fetch(`/api/admin/products?ids=${idsParam}`, {
        method: 'DELETE',
        credentials: 'same-origin',
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to delete product(s)');
      }

      alert(result.message || `Successfully deleted ${ids.length} product(s)`);
      clearSelection();
      await refetch();
    } catch (error) {
      console.error('Delete error:', error);
      alert(error instanceof Error ? error.message : 'Failed to delete product(s)');
    }
  }, [clearSelection, refetch]);

  // Bulk activate/deactivate
  const handleBulkStatusChange = useCallback(async (ids: number[], isActive: boolean) => {
    if (ids.length === 0) return;

    try {
      for (const id of ids) {
        const response = await fetch(`/api/admin/products?id=${id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({ isActive }),
        });
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || `Failed to ${isActive ? 'activate' : 'deactivate'} product ${id}`);
        }
      }

      alert(`Successfully ${isActive ? 'activated' : 'set to draft'} ${ids.length} product(s)`);
      clearSelection();
      await refetch();
    } catch (error) {
      console.error('Status change error:', error);
      alert(error instanceof Error ? error.message : `Failed to ${isActive ? 'activate' : 'set to draft'} product(s)`);
    }
  }, [clearSelection, refetch]);

  const handleBulkAction = useCallback((action: 'delete' | 'activate' | 'draft' | 'export') => {
    const ids = selectAllPages ? Array.from(allFilteredIds) : Array.from(selectedIds);
    if (ids.length === 0) return;

    switch (action) {
      case 'delete':
        handleDelete(ids);
        break;
      case 'activate':
        handleBulkStatusChange(ids, true);
        break;
      case 'draft':
        handleBulkStatusChange(ids, false);
        break;
      case 'export':
        // TODO: Implement CSV export
        alert(`Would export ${ids.length} product(s) to CSV`);
        break;
    }
  }, [selectAllPages, allFilteredIds, selectedIds, handleDelete, handleBulkStatusChange, clearSelection]);

  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(page);
    setSelectedIds(new Set());
    setSelectAllPages(false);
  }, []);

  const handlePageSizeChange = useCallback((size: number) => {
    setPageSize(size);
    setCurrentPage(1);
    setSelectedIds(new Set());
    setSelectAllPages(false);
  }, []);

  // ─── Render ──────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <Loader2 size={32} className={styles.loader} />
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.errorContainer}>
        <AlertTriangle size={32} className={styles.errorIcon} />
        <h3 className={styles.errorTitle}>Failed to load products</h3>
        <p className={styles.errorMessage}>{error}</p>
        <button className={styles.errorRetry} onClick={() => refetch()}>
          <RotateCcw size={18} /> Retry
        </button>
      </div>
    );
  }

  return (
    <div className={styles.shell}>
      {/* KPI Summary Cards */}
      <section className={styles.kpiGrid} aria-label="Product metrics">
        <article className={styles.kpiCard}>
          <div className={styles.kpiTop}>
            <span className={styles.kpiIcon} aria-hidden>
              <Package size={20} />
            </span>
            <span className={styles.kpiLabel}>Total Products</span>
          </div>
          <p className={styles.kpiValue}>{kpiData.total}</p>
          <p className={styles.kpiFoot}>
            <span className={styles.kpiMuted}>in catalog</span>
          </p>
        </article>

        <article className={styles.kpiCard}>
          <div className={styles.kpiTop}>
            <span className={styles.kpiIcon} aria-hidden style={{ background: 'rgba(34, 197, 94, 0.15)' }}>
              <Check size={20} style={{ color: '#22c55e' }} />
            </span>
            <span className={styles.kpiLabel}>Active Products</span>
          </div>
          <p className={styles.kpiValue}>{kpiData.active}</p>
          <p className={styles.kpiFoot}>
            <span className={styles.kpiMuted}>published & in stock</span>
          </p>
        </article>

        <article className={styles.kpiCard}>
          <div className={styles.kpiTop}>
            <span className={styles.kpiIcon} aria-hidden style={{ background: 'rgba(255, 107, 0, 0.15)' }}>
              <AlertTriangle size={20} style={{ color: '#ff6b00' }} />
            </span>
            <span className={styles.kpiLabel}>Draft Products</span>
          </div>
          <p className={styles.kpiValue}>{kpiData.draft}</p>
          <p className={styles.kpiFoot}>
            <span className={styles.kpiMuted}>pending review</span>
          </p>
        </article>

        <article className={styles.kpiCard}>
          <div className={styles.kpiTop}>
            <span className={styles.kpiIcon} aria-hidden style={{ background: 'rgba(239, 68, 68, 0.15)' }}>
              <X size={20} style={{ color: '#ef4444' }} />
            </span>
            <span className={styles.kpiLabel}>Low / Out of Stock</span>
          </div>
          <p className={styles.kpiValue}>{kpiData.lowStock}</p>
          <p className={styles.kpiFoot}>
            <span className={styles.kpiMuted}>need restocking</span>
          </p>
        </article>
      </section>

      {/* Toolbar: Search + Filters + Add Product */}
      <section className={styles.toolbar} aria-label="Product filters and actions">
        <div className={styles.toolbarLeft}>
          <div className={styles.searchBox}>
            <Search size={18} className={styles.searchIcon} />
            <input
              type="search"
              className={styles.searchInput}
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search products"
              autoFocus
            />
          </div>

          <div className={styles.filterGroup}>
            <button
              type="button"
              className={`${styles.filterBtn} ${statusFilter !== 'all' ? styles.filterActive : ''}`}
              onClick={() => setStatusFilter(statusFilter === 'all' ? 'active' : statusFilter === 'active' ? 'draft' : statusFilter === 'draft' ? 'out-of-stock' : 'all')}
              aria-label={`Status filter: ${statusFilter}`}
            >
              <Filter size={16} />
              <span>{statusFilter === 'all' ? 'All Status' : getStatusLabel(statusFilter)}</span>
              <ChevronDown size={14} />
            </button>

            <select
              className={styles.filterSelect}
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
            >
              <option value="all">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>

            <select
              className={styles.filterSelect}
              value={genderFilter}
              onChange={(e) => setGenderFilter(e.target.value)}
              aria-label="Filter by gender"
            >
              <option value="all">All Genders</option>
              {GENDERS.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>
        </div>

        <div className={styles.toolbarRight}>
          <Link href="/admin/products/new" className={styles.addProductBtn}>
            <Plus size={18} />
            <span>Add Product</span>
          </Link>
        </div>
      </section>

      {/* Bulk Actions Bar */}
      {(selectedIds.size > 0 || selectAllPages) && (
        <div className={styles.bulkBar} role="status" aria-live="polite">
          <div className={styles.bulkInfo}>
            {selectAllPages
              ? `${filteredProducts.length} products selected`
              : `${selectedIds.size} of ${paginatedProducts.length} selected`}
            {selectAllPages && <span className={styles.selectAllLink} onClick={() => { setSelectAllPages(false); setSelectedIds(new Set()); }}>Clear selection</span>}
          </div>
          <div className={styles.bulkActions}>
            <button className={styles.bulkBtn} onClick={() => handleBulkAction('activate')}>Set Active</button>
            <button className={styles.bulkBtn} onClick={() => handleBulkAction('draft')}>Set Draft</button>
            <button className={styles.bulkBtn} onClick={() => handleBulkAction('export')}>
              <Download size={14} /> Export CSV
            </button>
            <button className={`${styles.bulkBtn} ${styles.bulkBtnDanger}`} onClick={() => handleBulkAction('delete')}>
              <Trash2 size={14} /> Delete
            </button>
          </div>
        </div>
      )}

      {/* Products Table */}
      <section className={styles.tableSection} aria-label="Products list">
        <div className={styles.tableWrapper}>
          <table className={styles.table} role="grid">
            <thead>
              <tr>
                <th scope="col" className={styles.thCheckbox} style={{ width: '56px' }}>
                  <input
                    type="checkbox"
                    className={styles.checkbox}
                    checked={isAllSelected}
                    onChange={handleSelectAll}
                    aria-label={selectAllPages ? 'Select all filtered products' : 'Select all products on this page'}
                    ref={(el) => { if (el) el.indeterminate = isIndeterminate; }}
                  />
                </th>
                {SORTABLE_COLUMNS.map(({ key, label }) => (
                  <th
                    key={key}
                    scope="col"
                    className={`${styles.th} ${sortColumn === key ? styles.thSorted : ''}`}
                    onClick={() => handleSort(key)}
                    style={{ cursor: sortColumn === key || key ? 'pointer' : 'default' }}
                    aria-sort={
                      sortColumn === key
                        ? sortDirection === 'asc'
                          ? 'ascending'
                          : sortDirection === 'desc'
                          ? 'descending'
                          : 'none'
                        : 'none'
                    }
                  >
                    <div className={styles.thContent}>
                      <span>{label}</span>
                      {sortColumn === key && sortDirection && (
                        sortDirection === 'asc' ? <ChevronUp size={14} className={styles.sortIcon} /> : <ChevronDown size={14} className={styles.sortIcon} />
                      )}
                      {sortColumn !== key && key && (
                        <span className={styles.sortIconPlaceholder}><ChevronDown size={14} /></span>
                      )}
                    </div>
                  </th>
                ))}
                <th scope="col" className={styles.thStatus} style={{ width: '120px' }}>
                  <span className={styles.thContent}>Status</span>
                </th>
                <th scope="col" className={styles.thActions} style={{ width: '100px' }}>
                  <span className={styles.thContent}>Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {paginatedProducts.length === 0 ? (
                <tr>
                  <td colSpan={TOTAL_COLUMNS} className={styles.emptyCell}>
                    <div className={styles.emptyState}>
                      <Package size={48} className={styles.emptyIcon} />
                      <h3 className={styles.emptyTitle}>No products found</h3>
                      <p className={styles.emptyDesc}>
                        {searchQuery || statusFilter !== 'all' || categoryFilter !== 'all' || genderFilter !== 'all'
                          ? 'Try adjusting your search or filters.'
                          : 'Get started by adding your first product.'}
                      </p>
                      {(!searchQuery && statusFilter === 'all' && categoryFilter === 'all' && genderFilter === 'all') && (
                        <Link href="/admin/products/new" className={styles.emptyAction}>
                          <Plus size={18} /> Add First Product
                        </Link>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedProducts.map((product) => (
                  <tr
                    key={product.id}
                    className={styles.tr}
                    onClick={(e) => {
                      if (!(e.target as HTMLElement).closest('button, a, input, select')) {
                        window.location.href = `/admin/products/${product.id}`;
                      }
                    }}
                    style={{ cursor: 'pointer' }}
                  >
                    <td className={styles.tdCheckbox}>
                      <input
                        type="checkbox"
                        className={styles.checkbox}
                        checked={selectedIds.has(product.id)}
                        onChange={() => handleSelectOne(product.id)}
                        onClick={(e) => e.stopPropagation()}
                        aria-label={`Select ${product.name}`}
                      />
                    </td>

                    <td className={styles.tdProduct}>
                      <div className={styles.productCell}>
                        <div className={styles.productThumb}>
                          <SmartImage
                            src={product.image}
                            alt={product.name}
                            label={product.name}
                            className={styles.thumbImg}
                          />
                        </div>
                        <div className={styles.productInfo}>
                          <Link
                            href={`/admin/products/${product.id}`}
                            className={styles.productName}
                            title={product.name}
                            onClick={(e) => e.stopPropagation()}
                          >
                            {product.name}
                          </Link>
                          <span className={styles.productId}>ID: {product.id}</span>
                        </div>
                      </div>
                    </td>

                    <td className={styles.tdCategory}>
                      <span className={styles.categoryBadge}>{product.category}</span>
                    </td>

                    <td className={styles.tdGender}>
                      <span className={styles.genderBadge}>{product.gender}</span>
                    </td>

                    <td className={styles.tdBadge}>
                      {product.badge ? (
                        <span className={`${styles.badge} ${getBadgeClass(styles, product.badge)}`}>
                          {getBadgeLabel(product.badge)}
                        </span>
                      ) : (
                        <span className={`${styles.badge} ${styles.badgeNone}`}>—</span>
                      )}
                    </td>

                    <td className={styles.tdStock}>
                      <span className={`${styles.stockBadge} ${product.inStock ? styles.stockIn : styles.stockOut}`}>
                        {product.inStock ? `In Stock (${product.sizes.length} sizes)` : 'Out of Stock'}
                      </span>
                    </td>

                    <td className={styles.tdPrice}>
                      <span className={styles.priceCurrent}>{formatPrice(product.price)}</span>
                      {product.discount > 0 && (
                        <span className={styles.priceOriginal}>{formatPrice(product.originalPrice)}</span>
                      )}
                    </td>

                    <td className={styles.tdVariants}>
                      <span className={styles.variantsCount}>{product.variantsCount} variants</span>
                      <span className={styles.variantsDetail}>
                        {product.sizes.length} sizes × {product.colors.length} colors
                      </span>
                    </td>

                    <td className={styles.tdAdded}>
                      <span>{formatAddedDate(product.addedDaysAgo)}</span>
                      <span className={styles.addedAgo}>({product.addedDaysAgo}d ago)</span>
                    </td>

                    <td className={styles.tdStatus}>
                      <span className={`${styles.statusBadge} ${getStatusClass(product.status, styles)}`}>
                        {getStatusLabel(product.status)}
                      </span>
                    </td>

                    <td className={styles.tdActions}>
                      <div className={styles.actionsMenu}>
                        <button
                          type="button"
                          className={styles.actionTrigger}
                          onClick={(e) => e.stopPropagation()}
                          aria-label={`Actions for ${product.name}`}
                        >
                          <MoreVertical size={18} />
                        </button>
                        <div className={styles.actionsDropdown}>
                          <Link href={`/admin/products/${product.id}`} className={styles.actionItem} onClick={(e) => e.stopPropagation()}>
                            <Eye size={16} /> View
                          </Link>
                          <Link href={`/admin/products/${product.id}/edit`} className={styles.actionItem} onClick={(e) => e.stopPropagation()}>
                            <Edit size={16} /> Edit
                          </Link>
                          <hr className={styles.dropdownDivider} />
                          {product.status === 'active' ? (
                            <button
                              type="button"
                              className={styles.actionItem}
                              onClick={(e) => {
                                e.stopPropagation();
                                if (confirm(`Unpublish "${product.name}"?`)) {
                                  handleBulkStatusChange([product.id], false);
                                }
                              }}
                            >
                              <X size={16} style={{ color: '#ef4444' }} /> Unpublish
                            </button>
                          ) : (
                            <button
                              type="button"
                              className={styles.actionItem}
                              onClick={(e) => {
                                e.stopPropagation();
                                if (confirm(`Publish "${product.name}"?`)) {
                                  handleBulkStatusChange([product.id], true);
                                }
                              }}
                            >
                              <Check size={16} style={{ color: '#22c55e' }} /> Publish
                            </button>
                          )}
                          <hr className={styles.dropdownDivider} />
                          <button
                            type="button"
                            className={`${styles.actionItem} ${styles.actionItemDanger}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (confirm(`Delete "${product.name}"? This action cannot be undone.`)) {
                                handleDelete([product.id]);
                              }
                            }}
                          >
                            <Trash2 size={16} /> Delete
                          </button>
                        </div>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <nav className={styles.pagination} aria-label="Pagination">
            <div className={styles.paginationInfo}>
              Showing <strong>{(currentPage - 1) * pageSize + 1}</strong> to <strong>{Math.min(currentPage * pageSize, filteredProducts.length)}</strong> of <strong>{filteredProducts.length}</strong> products
            </div>
            <div className={styles.paginationControls}>
              <select
                className={styles.pageSizeSelect}
                value={pageSize}
                onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                aria-label="Products per page"
              >
                <option value={10}>10 per page</option>
                <option value={25}>25 per page</option>
                <option value={50}>50 per page</option>
                <option value={100}>100 per page</option>
              </select>

              <div className={styles.pageButtons}>
                <button
                  className={styles.pageBtn}
                  onClick={() => handlePageChange(1)}
                  disabled={currentPage === 1}
                  aria-label="First page"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  className={styles.pageBtn}
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  aria-label="Previous page"
                >
                  <ChevronLeft size={18} />
                </button>

                <div className={styles.pageNumbers}>
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter((page) => {
                      if (totalPages <= 7) return true;
                      if (page <= 2) return true;
                      if (page > totalPages - 2) return true;
                      if (page >= currentPage - 1 && page <= currentPage + 1) return true;
                      return false;
                    })
                    .map((page, idx, arr) => (
                      <Fragment key={page}>
                        {idx > 0 && arr[idx - 1] !== page - 1 && <span className={styles.pageEllipsis}>…</span>}
                        <button
                          className={`${styles.pageBtn} ${styles.pageNumber} ${currentPage === page ? styles.pageActive : ''}`}
                          onClick={() => handlePageChange(page)}
                          aria-label={`Page ${page}`}
                          aria-current={currentPage === page ? 'page' : undefined}
                        >
                          {page}
                        </button>
                      </Fragment>
                    ))}
                </div>

                <button
                  className={styles.pageBtn}
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  aria-label="Next page"
                >
                  <ChevronRight size={18} />
                </button>
                <button
                  className={styles.pageBtn}
                  onClick={() => handlePageChange(totalPages)}
                  disabled={currentPage === totalPages}
                  aria-label="Last page"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </nav>
        )}
      </section>
    </div>
  );
}