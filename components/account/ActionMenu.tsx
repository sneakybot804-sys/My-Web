'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { MoreVertical } from 'lucide-react';

export interface MenuItem {
  label: string;
  onSelect?: () => void;
  href?: string;
  danger?: boolean;
}

/** A small dropdown. Only pass actions that are really implemented. */
export default function ActionMenu({ label, items }: { label: string; items: MenuItem[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className='ac-menu' ref={ref}>
      <button type='button' className='ac-menu-btn' aria-haspopup='menu' aria-expanded={open} aria-label={label} onClick={() => setOpen((v) => !v)}>
        <MoreVertical size={18} aria-hidden />
      </button>
      {open && (
        <ul className='ac-menu-list' role='menu'>
          {items.map((item) => (
            <li key={item.label} role='none'>
              {item.href ? (
                <Link href={item.href} role='menuitem' className='ac-menu-item' onClick={() => setOpen(false)}>{item.label}</Link>
              ) : (
                <button
                  type='button'
                  role='menuitem'
                  className={`ac-menu-item${item.danger ? ' is-danger' : ''}`}
                  onClick={() => {
                    setOpen(false);
                    item.onSelect?.();
                  }}
                >
                  {item.label}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
