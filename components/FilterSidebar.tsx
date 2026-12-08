'use client';

import { useState, type ReactNode } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { useCatalog } from '@/context/CatalogContext';
import {
  CATEGORIES,
  COLORS,
  DISCOUNT_TIERS,
  GENDERS,
  MAX_PRICE,
  SIZES,
} from '@/data/constants';
import { formatPrice } from '@/lib/format';

function Section({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="f-section">
      <button type="button" className="f-head" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <span>{title}</span>
        <ChevronDown size={16} className={open ? '' : 'rot'} />
      </button>
      {open && <div className="f-body">{children}</div>}
    </div>
  );
}

function CheckRow({ label, count, checked, onChange }: { label: string; count?: number; checked: boolean; onChange: () => void }) {
  return (
    <label className="check-row">
      <input type="checkbox" checked={checked} onChange={onChange} />
      <span className="box" aria-hidden>{checked && <Check size={11} strokeWidth={3} />}</span>
      <span className="check-label">{label}{count !== undefined ? ` (${count})` : ''}</span>
    </label>
  );
}

export default function FilterSidebar() {
  const c = useCatalog();
  const f = c.filters;

  return (
    <div className="filters">
      <div className="filters-top">
        <h2>Filters</h2>
        <button type="button" className="link-btn" onClick={c.clearAll} disabled={c.activeCount === 0}>
          Clear All
        </button>
      </div>

      <Section title="Category">
        {CATEGORIES.map((cat) => (
          <CheckRow key={cat} label={cat} checked={f.categories.includes(cat)} onChange={() => c.toggleCategory(cat)} />
        ))}
      </Section>

      <Section title="Gender">
        {GENDERS.map((g) => (
          <CheckRow key={g} label={g} checked={f.genders.includes(g)} onChange={() => c.toggleGender(g)} />
        ))}
      </Section>

      <Section title="Size">
        <div className="sizes">
          {SIZES.map((s) => (
            <button
              type="button"
              key={s}
              className={`size-btn${f.sizes.includes(s) ? ' is-selected' : ''}`}
              aria-pressed={f.sizes.includes(s)}
              onClick={() => c.toggleSize(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </Section>

      <Section title="Color">
        <div className="swatches">
          {COLORS.map((col) => {
            const selected = f.colors.includes(col.name);
            return (
              <button
                type="button"
                key={col.name}
                className={`swatch${selected ? ' is-selected' : ''}`}
                style={{ background: col.hex }}
                aria-label={col.name}
                aria-pressed={selected}
                title={col.name}
                onClick={() => c.toggleColor(col.name)}
              />
            );
          })}
        </div>
      </Section>

      <Section title="Price Range">
        <div className="range">
          <label>
            <span className="sr-only">Minimum price</span>
            <input type="range" min={0} max={MAX_PRICE} step={50} value={f.priceMin} onChange={(e) => c.setPriceMin(Number(e.target.value))} />
          </label>
          <label>
            <span className="sr-only">Maximum price</span>
            <input type="range" min={0} max={MAX_PRICE} step={50} value={f.priceMax} onChange={(e) => c.setPriceMax(Number(e.target.value))} />
          </label>
          <div className="range-values">
            <span>{formatPrice(f.priceMin)}</span>
            <span>{formatPrice(f.priceMax)}</span>
          </div>
        </div>
      </Section>

      <Section title="Discount">
        {DISCOUNT_TIERS.map((d) => (
          <label className="check-row" key={d}>
            <input type="radio" name="discount" checked={f.minDiscount === d} onChange={() => c.setMinDiscount(d)} onClick={() => f.minDiscount === d && c.setMinDiscount(d)} />
            <span className="box radio" aria-hidden>{f.minDiscount === d && <span className="dot" />}</span>
            <span className="check-label">{d}% and above</span>
          </label>
        ))}
      </Section>

      <Section title="Availability">
        <CheckRow label="In Stock" checked={f.availability.includes('in')} onChange={() => c.toggleAvailability('in')} />
        <CheckRow label="Out of Stock" checked={f.availability.includes('out')} onChange={() => c.toggleAvailability('out')} />
      </Section>
    </div>
  );
}