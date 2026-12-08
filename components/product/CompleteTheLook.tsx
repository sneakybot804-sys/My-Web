'use client';

import { useMemo, useState } from 'react';
import { Check, Plus } from 'lucide-react';
import SmartImage from '@/components/SmartImage';
import Modal from '@/components/ui/Modal';
import { useShop } from '@/context/ShopContext';
import { colorHex, formatPrice } from '@/lib/format';
import { getDetails } from '@/data/productDetails';
import { type ApiProduct } from '@/data/apiProducts';

interface CompleteTheLookProps {
  current: ApiProduct;
  color: string;
  size: string | null;
  onColorChange: (color: string) => void;
  allProducts: ApiProduct[];
}

export default function CompleteTheLook({ current, color, size, onColorChange, allProducts }: CompleteTheLookProps) {
  const { addToCart, showToast, setPanel } = useShop();

  const lookIds = useMemo(() => getDetails(current).lookIds, [current]);

  const items = useMemo(
    () =>
      lookIds.flatMap((id) => {
        const p = allProducts.find((p) => p.id === id);
        return p ? [p] : [];
      }),
    [lookIds, allProducts],
  );

  const [selected, setSelected] = useState<number[]>(() => items.map((p) => p.id));
  const [colors, setColors] = useState<Record<number, string>>({});
  const [sizes, setSizes] = useState<Record<number, string>>({});
  const [sizeModal, setSizeModal] = useState(false);

  if (items.length < 2) return null;

  const colorOf = (p: ApiProduct) => (p.id === current.id ? color : colors[p.id] ?? p.colors[0]);
  const sizeOf = (p: ApiProduct): string | undefined =>
    sizes[p.id] ?? (p.id === current.id ? size ?? undefined : undefined);

  const chosen = items.filter((p) => selected.includes(p.id) && p.inStock);
  const total = chosen.reduce((sum, p) => sum + p.price, 0);
  const original = chosen.reduce((sum, p) => sum + p.originalPrice, 0);
  const savings = original - total;

  const toggle = (id: number) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const commit = () => {
    chosen.forEach((p) => addToCart(p.id, colorOf(p), { size: sizeOf(p), silent: true }));
    showToast(`Added ${chosen.length} ${chosen.length === 1 ? 'item' : 'items'} to bag`, {
      label: 'View bag',
      onClick: () => setPanel('bag'),
    });
    setSizeModal(false);
  };

  const addAll = () => {
    if (chosen.length === 0) {
      showToast('Select at least one item');
      return;
    }
    if (chosen.some((p) => !sizeOf(p))) setSizeModal(true);
    else commit();
  };

  const allSized = chosen.every((p) => sizeOf(p));

  return (
    <section className='look' aria-labelledby='look-title'>
      <div className='look-head'>
        <div>
          <h2 id='look-title'>Complete The Look</h2>
          <p className='muted'>Get the full outfit and save more.</p>
        </div>
        <button type='button' className='look-add' onClick={addAll}>
          <span>Add All to Bag</span>
          {savings > 0 && <small>Save {formatPrice(savings)} →</small>}
        </button>
      </div>

      <div className='look-grid'>
        {items.map((p, i) => {
          const isSelected = selected.includes(p.id);
          const activeColor = colorOf(p);
          return (
            <div className='look-fragment' key={p.id}>
              {i > 0 && (
                <span className='look-plus' aria-hidden>
                  <Plus size={16} />
                </span>
              )}
              <article className={`look-card${isSelected ? ' is-selected' : ''}`}>
                <div className='look-media'>
                  <SmartImage src={p.image} alt={p.name} label={p.name} />
                  <label className='look-check'>
                    <input type='checkbox' checked={isSelected} onChange={() => toggle(p.id)} />
                    <span className='look-box' aria-hidden>
                      {isSelected && <Check size={13} strokeWidth={3} />}
                    </span>
                    <span className='sr-only'>Include {p.name}</span>
                  </label>
                </div>
                <div className='look-body'>
                  <p className='look-name'>{p.name}</p>
                  <p className='look-price'>
                    <strong>{formatPrice(p.price)}</strong> {formatPrice(p.originalPrice)}
                  </p>
                  <div className='look-swatches' role='radiogroup' aria-label={`${p.name} color`}>
                    {p.colors.slice(0, 3).map((c) => (
                      <button
                        key={c}
                        type='button'
                        role='radio'
                        aria-checked={c === activeColor}
                        aria-label={c}
                        title={c}
                        className={`dot-swatch${c === activeColor ? ' is-selected' : ''}`}
                        style={{ background: colorHex(c) }}
                        onClick={() => (p.id === current.id ? onColorChange(c) : setColors((prev) => ({ ...prev, [p.id]: c })))}
                      />
                    ))}
                  </div>
                </div>
              </article>
            </div>
          );
        })}
      </div>

      <p className='look-total'>
        Selected total: <strong>{formatPrice(total)}</strong>
        {savings > 0 && <span> (was {formatPrice(original)})</span>}
      </p>

      <Modal open={sizeModal} onClose={() => setSizeModal(false)} title='Select sizes'>
        <div className='look-sizes'>
          {chosen.map((p) => (
            <div key={p.id} className='look-size-row'>
              <p><strong>{p.name}</strong></p>
              <div className='pdp-sizes' role='radiogroup' aria-label={`${p.name} size`}>
                {p.sizes.map((s) => (
                  <button
                    key={s}
                    type='button'
                    role='radio'
                    aria-checked={sizeOf(p) === s}
                    className={`pdp-size${sizeOf(p) === s ? ' is-selected' : ''}`}
                    onClick={() => setSizes((prev) => ({ ...prev, [p.id]: s }))}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <button type='button' className='btn btn-dark btn-block' disabled={!allSized} onClick={commit}>
            ADD {chosen.length} {chosen.length === 1 ? 'ITEM' : 'ITEMS'} TO BAG
          </button>
          {!allSized && <p className='muted note'>Choose a size for every selected item.</p>}
        </div>
      </Modal>
    </section>
  );
}