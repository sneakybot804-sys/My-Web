'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { HERO_IMAGE } from '@/data/images';
import { useCatalog, type QuickKey } from '@/context/CatalogContext';
import { useGoToCollection } from '@/lib/useGoToCollection';
import SmartImage from './SmartImage';

export default function Hero() {
  const { selectQuick } = useCatalog();
  const goToCollection = useGoToCollection();

  const shop = (key: QuickKey) => {
    selectQuick(key);
    goToCollection();
  };

  return (
    <section className="hero" aria-label="New season collection">
      <div className="hero-panel">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden>›</span>
          <button type="button" onClick={() => shop('ALL')}>Collection</button>
        </nav>

        <p className="eyebrow">NEW SEASON 2026</p>
        <h1 className="hero-title">
          SHOP<br />VYRO
        </h1>
        <p className="hero-sub">Curated styles for your everyday statement.</p>

        <div className="hero-cta">
          <button type="button" className="btn btn-dark" onClick={() => shop('MEN')}>
            SHOP MEN <ArrowRight size={14} />
          </button>
          <button type="button" className="btn btn-outline" onClick={() => shop('WOMEN')}>
            SHOP WOMEN <ArrowRight size={14} />
          </button>
        </div>

        <dl className="metrics">
          <div>
            <dt>500K+</dt>
            <dd>HAPPY CUSTOMERS</dd>
          </div>
          <div>
            <dt>4.8 ★</dt>
            <dd>RATED BRAND</dd>
          </div>
          <div>
            <dt>TRENDING</dt>
            <dd>STREETWEAR</dd>
          </div>
        </dl>
      </div>

      <div className="hero-media">
        <SmartImage src={HERO_IMAGE} alt="Two models wearing VYRO streetwear against concrete architecture" label="VYRO" />
        <p className="marker marker-hero" aria-hidden>
          MORE<br />THAN<br />CLOTHES.<br />{"IT'S A"}<br />
          <span className="marker-underlined">
            MINDSET.
            <svg viewBox="0 0 120 10" preserveAspectRatio="none" aria-hidden>
              <path d="M2 6 C 20 1, 40 9, 60 4 S 100 8, 118 3" fill="none" stroke="#E53945" strokeWidth="3" strokeLinecap="round" />
            </svg>
          </span>
        </p>
      </div>
    </section>
  );
}
