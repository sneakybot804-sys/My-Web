'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import './ui.css';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  size?: 'md' | 'lg';
  children: ReactNode;
}

export default function Modal({ open, onClose, title, size = 'md', children }: ModalProps) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
      previous?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className='modal-overlay' onClick={onClose}>
      <div
        className={`modal modal-${size}`}
        role='dialog'
        aria-modal='true'
        aria-labelledby={titleId}
        onClick={(e) => e.stopPropagation()}
      >
        <div className='modal-head'>
          <h2 id={titleId}>{title}</h2>
          <button ref={closeRef} type='button' className='icon-btn' onClick={onClose} aria-label={`Close ${title}`}>
            <X size={20} />
          </button>
        </div>
        <div className='modal-body'>{children}</div>
      </div>
    </div>
  );
}
