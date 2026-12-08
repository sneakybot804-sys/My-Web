'use client';

import { useEffect, useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import Link from 'next/link';
import { CatalogProvider, useCatalog, type SortKey } from '@/context/CatalogContext';
import FilterSidebar from '@/components/FilterSidebar';
import Pagination from '@/components/Pagination';
import ProductGrid from '@/components/ProductGrid';
import PromoBanner from '@/components/PromoBanner';

const SORTS: Array<{ value: SortKey; label: string }> = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'bestselling', label: 'Best Selling' },
];

function ProductsContent() {
  const c = useCatalog();
  const first = c.pageItems.slice(0, 8);
  const rest = c.pageItems.slice(8);

  const changePage = (p: number) => {
    c.setPage(p);
    document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      <section id="collection" className="container collection" aria-label="Products">
        <aside className="sidebar desktop-only" aria-label="Filters">
          <FilterSidebar />
        </aside>

        <div className="content">
          <div className="toolbar">
            <span className="count">
              Showing {c.filtered.length} {c.filtered.length === 1 ? 'Product' : 'Products'}
            </span>
            <button type="button" className="btn btn-outline btn-sm mobile-only" onClick={() => c.setDrawerOpen(true)}>
              <SlidersHorizontal size={14} /> Filters{c.activeCount > 0 ? ` (${c.activeCount})` : ''}
            </button>
            <label className="sort">
              <span>Sort By:</span>
              <select value={c.sort} onChange={(e) => c.setSort(e.target.value as SortKey)}>
                {SORTS.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </label>
          </div>

          {c.isLoading ? (
            <div className="loading">Loading products...</div>
          ) : c.filtered.length === 0 ? (
            <div className="empty">
              <p>No products match your filters.</p>
              <button type="button" className="btn btn-dark" onClick={c.clearAll}>CLEAR ALL</button>
            </div>
          ) : (
            <>
              <ProductGrid items={first} />
              <PromoBanner />
              {rest.length > 0 && <ProductGrid items={rest} />}
            </>
          )}

          <Pagination page={c.page} totalPages={c.totalPages} onChange={changePage} />
        </div>

        {c.drawerOpen && (
          <div className="overlay" onClick={() => c.setDrawerOpen(false)}>
            <div className="drawer" role="dialog" aria-modal="true" aria-label="Filters" onClick={(e) => e.stopPropagation()}>
              <div className="panel-head">
                <h2>Filters</h2>
                <button type="button" className="icon-btn" onClick={() => c.setDrawerOpen(false)} aria-label="Close filters">
                  <X size={20} />
                </button>
              </div>
              <div className="panel-body">
                <FilterSidebar />
              </div>
              <div className="panel-foot">
                <button type="button" className="btn btn-dark btn-block" onClick={() => c.setDrawerOpen(false)}>
                  APPLY ({c.filtered.length} {c.filtered.length === 1 ? 'product' : 'products'})
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </>
  );
}

export default function ProductsPage() {
  return (
    <CatalogProvider>
      <ProductsContent />
    </CatalogProvider>
  );
}