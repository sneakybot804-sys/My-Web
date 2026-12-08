'use client';

import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import SmartImage from '@/components/SmartImage';

interface LightboxProps {
  images: Array<{ src: string; alt: string }>;
  index: number;
  onClose: () => void;
  onIndex: (index: number) => void;
}

export default function Lightbox({ images, index, onClose, onIndex }: LightboxProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const count = images.length;
  const current = images[index];

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      previous?.focus?.();
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') onIndex((index - 1 + count) % count);
      else if (e.key === 'ArrowRight') onIndex((index + 1) % count);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, count, onClose, onIndex]);

  if (!current) return null;

  return (
    <div className='lightbox' role='dialog' aria-modal='true' aria-label='Image viewer' onClick={onClose}>
      <button ref={closeRef} type='button' className='lb-btn lb-close' onClick={onClose} aria-label='Close image viewer'>
        <X size={22} />
      </button>
      {count > 1 && (
        <button type='button' className='lb-btn lb-prev' onClick={(e) => { e.stopPropagation(); onIndex((index - 1 + count) % count); }} aria-label='Previous image'>
          <ChevronLeft size={26} />
        </button>
      )}
      <div className='lb-stage' onClick={(e) => e.stopPropagation()}>
        <SmartImage src={current.src} alt={current.alt} label={current.alt} />
      </div>
      {count > 1 && (
        <button type='button' className='lb-btn lb-next' onClick={(e) => { e.stopPropagation(); onIndex((index + 1) % count); }} aria-label='Next image'>
          <ChevronRight size={26} />
        </button>
      )}
      <p className='lb-count' aria-live='polite'>
        {index + 1} / {count}
      </p>
    </div>
  );
}
