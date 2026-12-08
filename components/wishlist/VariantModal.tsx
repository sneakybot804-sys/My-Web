'use client';

import { useState } from 'react';
import { AlertCircle, Info } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import { colorHex, type Product } from '@/data/products';

export interface VariantItem {
  product: Product;
  color: string;
}

export interface Selection {
  size: string;
  color: string;
}

interface VariantModalProps {
  title: string;
  items: VariantItem[];
  confirmLabel: string;
  /** Extra context, for example items that were skipped because they are sold out. */
  note?: string;
  onConfirm: (selections: Record<number, Selection>) => void;
  onClose: () => void;
}

/** Asks for the size (and lets the customer confirm the colour) of every listed product before it goes to the bag. */
export default function VariantModal({ title, items, confirmLabel, note, onConfirm, onClose }: VariantModalProps) {
  const [sizes, setSizes] = useState<Record<number, string>>({});
  const [colors, setColors] = useState<Record<number, string>>(() =>
    Object.fromEntries(items.map((i) => [i.product.id, i.color])),
  );
  const [error, setError] = useState(false);

  const confirm = () => {
    if (items.some((i) => !sizes[i.product.id])) {
      setError(true);
      return;
    }
    onConfirm(Object.fromEntries(items.map((i) => [i.product.id, { size: sizes[i.product.id], color: colors[i.product.id] }])));
  };

  return (
    <Modal open onClose={onClose} title={title}>
      <div className='wl-var-list'>
        {note && (
          <p className='wl-note'>
            <Info size={15} aria-hidden /> {note}
          </p>
        )}

        {items.map(({ product }) => (
          <div key={product.id} className='wl-var-row'>
            <p className='wl-var-name'>{product.name}</p>

            <div className='wl-swatches' role='radiogroup' aria-label={`${product.name} color`}>
              {product.colors.map((c) => (
                <button
                  key={c}
                  type='button'
                  role='radio'
                  aria-checked={colors[product.id] === c}
                  aria-label={c}
                  title={c}
                  className={`wl-swatch${colors[product.id] === c ? ' is-selected' : ''}`}
                  style={{ background: colorHex(c) }}
                  onClick={() => setColors((prev) => ({ ...prev, [product.id]: c }))}
                />
              ))}
            </div>
            <p className='muted wl-var-color'>Color: {colors[product.id]}</p>

            <div className='wl-sizes' role='radiogroup' aria-label={`${product.name} size`}>
              {product.sizes.map((s) => (
                <button
                  key={s}
                  type='button'
                  role='radio'
                  aria-checked={sizes[product.id] === s}
                  className={`wl-size${sizes[product.id] === s ? ' is-selected' : ''}`}
                  onClick={() => {
                    setSizes((prev) => ({ ...prev, [product.id]: s }));
                    setError(false);
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ))}

        {error && (
          <p className='wl-error' role='alert'>
            <AlertCircle size={14} aria-hidden /> Choose a size for {items.length === 1 ? 'this item' : 'every item'} to continue.
          </p>
        )}

        <button type='button' className='btn btn-dark btn-block' onClick={confirm}>{confirmLabel}</button>
      </div>
    </Modal>
  );
}
