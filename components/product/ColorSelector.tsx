'use client';

import { Check } from 'lucide-react';
import { colorHex } from '@/data/products';

interface ColorSelectorProps {
  colors: string[];
  value: string;
  onChange: (color: string) => void;
}

export default function ColorSelector({ colors, value, onChange }: ColorSelectorProps) {
  return (
    <div className='pdp-field'>
      <p className='pdp-label'>
        Color: <strong>{value}</strong>
      </p>
      <div className='pdp-swatches' role='radiogroup' aria-label='Color'>
        {colors.map((name) => {
          const selected = name === value;
          const hex = colorHex(name);
          return (
            <button
              key={name}
              type='button'
              role='radio'
              aria-checked={selected}
              aria-label={name}
              title={name}
              className={`pdp-swatch${selected ? ' is-selected' : ''}`}
              style={{ background: hex }}
              onClick={() => onChange(name)}
            >
              {selected && <Check size={14} strokeWidth={3} color={hex.toLowerCase() === '#ffffff' || hex === '#D6C7A9' ? '#080808' : '#ffffff'} />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
