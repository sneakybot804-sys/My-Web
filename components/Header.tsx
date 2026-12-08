'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useCatalog, type QuickKey } from '@/context/CatalogContext';
import { useShop } from '@/context/ShopContext';
import { useGoToCollection } from '@/lib/useGoToCollection';
import SidePanel from './SidePanel';

const NAV: QuickKey[] = ['MEN', 'WOMEN', 'OVERSIZED', 'NEW ARRIVALS', 'BEST SELLERS', 'SALE'];

export default function Header() {
  const { quick, selectQuick, search, setSearch } = useCatalog();
  const { cartCount, wishlist, panel, setPanel } = useShop();
  const goToCollection = useGoToCollection();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const choose = (key: QuickKey) => {
    selectQuick(key);
    setMenuOpen(false);
    goToCollection();
  };

  const searchField = (
    <form
      className='search'
      role='search'
      onSubmit={(e) => {
        e.preventDefault();
        setSearchOpen(false);
        goToCollection();
      }}
    >
      <input
        type='search'
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder='Search for products...'
        aria-label='Search for products'
      />
      <button type='submit' aria-label='Search'>
        <Search size={16} />
      </button>
    </form>
  );

  return (
    <header className='header'>
      <div className='header-row'>
        <button
          type='button'
          className='icon-btn mobile-only'
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <Link href='/' className='logo' aria-label='VYRO home'>
          VYRO
        </Link>

        <nav className='nav desktop-only' aria-label='Main'>
          {NAV.map((key) => (
            <button
              type='button'
              key={key}
              className={`nav-link${quick === key ? ' is-active' : ''}${key === 'SALE' ? ' is-sale' : ''}`}
              onClick={() => choose(key)}
            >
              {key}
            </button>
          ))}
        </nav>

        <div className='header-actions'>
          <div className='desktop-only'>{searchField}</div>
          <button
            type='button'
            className='icon-btn mobile-only'
            aria-label='Toggle search'
            aria-expanded={searchOpen}
            onClick={() => setSearchOpen((v) => !v)}
          >
            <Search size={20} />
          </button>
          <Link href='/account' className='icon-btn desktop-only' aria-label='Account'>
            <User size={20} />
          </Link>
          <Link href='/wishlist' className='icon-btn' aria-label={`Wishlist, ${wishlist.length} items`}>
            <Heart size={20} />
            {wishlist.length > 0 && <span className='badge-dot'>{wishlist.length}</span>}
          </Link>
          <button type='button' className='icon-btn' aria-label={`Bag, ${cartCount} items`} onClick={() => setPanel('bag')}>
            <ShoppingBag size={20} />
            {cartCount > 0 && <span className='badge-dot'>{cartCount}</span>}
          </button>
        </div>
      </div>

      {searchOpen && <div className='mobile-search mobile-only'>{searchField}</div>}

      {menuOpen && (
        <nav className='mobile-menu mobile-only' aria-label='Mobile'>
          {NAV.map((key) => (
            <button
              type='button'
              key={key}
              className={`mobile-link${key === 'SALE' ? ' is-sale' : ''}${quick === key ? ' is-active' : ''}`}
              onClick={() => choose(key)}
            >
              {key}
            </button>
          ))}
          <Link href='/account' className='mobile-link' onClick={() => setMenuOpen(false)}>
            ACCOUNT
          </Link>
        </nav>
      )}

      {panel && <SidePanel kind={panel} onClose={() => setPanel(null)} />}
    </header>
  );
}
