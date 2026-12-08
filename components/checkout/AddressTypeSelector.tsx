'use client';

import { useRef } from 'react';
import { Briefcase, Home, MapPin, type LucideIcon } from 'lucide-react';
import type { AddressType } from '@/lib/checkoutValidation';

const OPTIONS: Array<{ value: AddressType; icon: LucideIcon }> = [
  { value: 'Home', icon: Home },
  { value: 'Work', icon: Briefcase },
  { value: 'Other', icon: MapPin },
];

export default function AddressTypeSelector({ value, onChange }: { value: AddressType; onChange: (v: AddressType) => void }) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  // Radio pattern: one tab stop (the selected option) and arrow keys move the selection.
  const onKeyDown = (e: React.KeyboardEvent, index: number) => {
    let next = index;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (index + 1) % OPTIONS.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (index - 1 + OPTIONS.length) % OPTIONS.length;
    else return;
    e.preventDefault();
    onChange(OPTIONS[next].value);
    refs.current[next]?.focus();
  };

  return (
    <fieldset className='co-fieldset'>
      <legend>Address Type</legend>
      <div className='co-types' role='radiogroup' aria-label='Address type'>
        {OPTIONS.map(({ value: option, icon: Icon }, index) => (
          <button
            key={option}
            ref={(el) => {
              refs.current[index] = el;
            }}
            type='button'
            role='radio'
            aria-checked={value === option}
            tabIndex={value === option ? 0 : -1}
            className={`co-type${value === option ? ' is-selected' : ''}`}
            onClick={() => onChange(option)}
            onKeyDown={(e) => onKeyDown(e, index)}
          >
            <Icon size={18} aria-hidden /> {option}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
