'use client';

import { useState } from 'react';
import { AlertCircle, Ruler } from 'lucide-react';
import Modal from '@/components/ui/Modal';

// Illustrative measurements only, not manufacturer data.
const CHART: Record<string, { chest: string; length: string; shoulder: string }> = {
  XS: { chest: '36 in / 91 cm', length: '26 in / 66 cm', shoulder: '17 in / 43 cm' },
  S: { chest: '38 in / 97 cm', length: '27 in / 69 cm', shoulder: '18 in / 46 cm' },
  M: { chest: '40 in / 102 cm', length: '28 in / 71 cm', shoulder: '19 in / 48 cm' },
  L: { chest: '42 in / 107 cm', length: '29 in / 74 cm', shoulder: '20 in / 51 cm' },
  XL: { chest: '44 in / 112 cm', length: '30 in / 76 cm', shoulder: '21 in / 53 cm' },
  XXL: { chest: '46 in / 117 cm', length: '31 in / 79 cm', shoulder: '22 in / 56 cm' },
};

interface SizeSelectorProps {
  sizes: string[];
  value: string | null;
  onChange: (size: string) => void;
  error: boolean;
}

export default function SizeSelector({ sizes, value, onChange, error }: SizeSelectorProps) {
  const [guideOpen, setGuideOpen] = useState(false);
  const apparel = sizes.every((s) => s in CHART);

  return (
    <div className='pdp-field' id='size-select'>
      <div className='pdp-label-row'>
        <p className='pdp-label' id='size-label'>Select Size</p>
        <button type='button' className='guide-btn' onClick={() => setGuideOpen(true)}>
          <Ruler size={14} aria-hidden /> Size Guide
        </button>
      </div>

      <div className='pdp-sizes' role='radiogroup' aria-labelledby='size-label'>
        {sizes.map((s) => (
          <button
            key={s}
            type='button'
            role='radio'
            aria-checked={s === value}
            className={`pdp-size${s === value ? ' is-selected' : ''}`}
            onClick={() => onChange(s)}
          >
            {s}
          </button>
        ))}
      </div>

      {error && (
        <p className='field-error' role='alert'>
          <AlertCircle size={14} aria-hidden /> Please select a size to continue.
        </p>
      )}

      <Modal open={guideOpen} onClose={() => setGuideOpen(false)} title='Size Guide'>
        {apparel ? (
          <>
            <table className='size-table'>
              <thead>
                <tr>
                  <th scope='col'>Size</th>
                  <th scope='col'>Chest</th>
                  <th scope='col'>Length</th>
                  <th scope='col'>Shoulder</th>
                </tr>
              </thead>
              <tbody>
                {sizes.map((s) => (
                  <tr key={s}>
                    <th scope='row'>{s}</th>
                    <td>{CHART[s].chest}</td>
                    <td>{CHART[s].length}</td>
                    <td>{CHART[s].shoulder}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className='muted note'>Illustrative measurements. Garment measurements may vary slightly.</p>
          </>
        ) : (
          <p className='muted'>A size chart for this product is not available yet. Sizes shown are illustrative.</p>
        )}
      </Modal>
    </div>
  );
}
