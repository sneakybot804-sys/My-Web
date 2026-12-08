'use client';

import { CATEGORY_IMAGES } from '@/data/images';
import { useCatalog, type QuickKey } from '@/context/CatalogContext';
import SmartImage from './SmartImage';

const STRIP: QuickKey[] = [
  'ALL',
  'MEN',
  'WOMEN',
  'OVERSIZED',
  'T-SHIRTS',
  'SHIRTS',
  'HOODIES',
  'BOTTOMWEAR',
  'JACKETS',
  'CO-ORDS',
  'DRESSES',
  'ACCESSORIES',
];

export default function CategoryStrip() {
  const { quick, selectQuick } = useCatalog();

  return (
    <section className="container" aria-label="Shop by category">
      <div className="strip">
        {STRIP.map((key) => {
          const image = CATEGORY_IMAGES[key];
          const selected = quick === key;
          return (
            <button
              type="button"
              key={key}
              className={`cat${selected ? ' is-selected' : ''}${key === 'ALL' ? ' cat-all' : ''}`}
              aria-pressed={selected}
              onClick={() => selectQuick(key)}
            >
              <div className="cat-media">
                {image && <SmartImage src={image} alt="" label="" />}
              </div>
              <span className="cat-label">{key}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
