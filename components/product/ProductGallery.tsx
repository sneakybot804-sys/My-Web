'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Play } from 'lucide-react';
import SmartImage from '@/components/SmartImage';
import type { GalleryItem } from '@/data/productDetails';
import Lightbox from './Lightbox';

type ImageItem = Extract<GalleryItem, { type: 'image' }>;

/**
 * One scroll-snap track serves both layouts: thumbnails and arrows drive it on desktop,
 * touch swipe drives it on mobile.
 */
export default function ProductGallery({ items, name }: { items: GalleryItem[]; name: string }) {
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState<number | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const lock = useRef<ReturnType<typeof setTimeout> | null>(null);

  const imageItems = items.filter((i): i is ImageItem => i.type === 'image');
  const safeIndex = Math.min(index, items.length - 1);

  // Different colour variant selected: start from the first image again.
  useEffect(() => {
    setIndex(0);
    trackRef.current?.scrollTo({ left: 0 });
  }, [items]);

  const goTo = useCallback(
    (i: number) => {
      const next = (i + items.length) % items.length;
      setIndex(next);
      const el = trackRef.current;
      if (!el) return;
      if (lock.current) clearTimeout(lock.current);
      // Ignore scroll events caused by this programmatic scroll.
      lock.current = setTimeout(() => {
        lock.current = null;
      }, 500);
      el.scrollTo({ left: next * el.clientWidth, behavior: 'smooth' });
    },
    [items.length],
  );

  const onScroll = () => {
    if (lock.current) return;
    const el = trackRef.current;
    if (!el || !el.clientWidth) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i !== index) setIndex(i);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goTo(safeIndex - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goTo(safeIndex + 1);
    }
  };

  const openZoom = (item: GalleryItem) => {
    if (item.type === 'image') setZoom(imageItems.indexOf(item));
  };

  const multiple = items.length > 1;

  return (
    <div className='gallery'>
      {multiple && (
        <div className='g-rail' role='tablist' aria-label='Product images'>
          {items.map((item, i) => (
            <button
              key={i}
              type='button'
              role='tab'
              aria-selected={i === safeIndex}
              aria-label={item.type === 'video' ? 'Product video preview' : `Image ${i + 1}: ${item.alt}`}
              className={`g-thumb${i === safeIndex ? ' is-active' : ''}`}
              onClick={() => goTo(i)}
            >
              {item.type === 'image' ? (
                <SmartImage src={item.src} alt='' label='' />
              ) : (
                <span className='g-video-tile'>
                  <Play size={22} fill='currentColor' />
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      <div className='g-main' tabIndex={0} role='group' aria-roledescription='carousel' aria-label={`${name} images`} onKeyDown={onKeyDown}>
        <div className='g-track' ref={trackRef} onScroll={onScroll}>
          {items.map((item, i) =>
            item.type === 'image' ? (
              <button key={i} type='button' className='g-slide' onClick={() => openZoom(item)} aria-label={`Zoom image ${i + 1} of ${items.length}`}>
                <SmartImage src={item.src} alt={item.alt} label={name} />
              </button>
            ) : (
              <div key={i} className='g-slide g-video' role='img' aria-label={item.alt}>
                <Play size={54} fill='currentColor' aria-hidden />
                <p>Product video preview</p>
                <small>Demo tile. No video file is attached yet.</small>
              </div>
            ),
          )}
        </div>

        {multiple && (
          <>
            <button type='button' className='g-arrow g-prev' onClick={() => goTo(safeIndex - 1)} aria-label='Previous image'>
              <ChevronLeft size={20} />
            </button>
            <button type='button' className='g-arrow g-next' onClick={() => goTo(safeIndex + 1)} aria-label='Next image'>
              <ChevronRight size={20} />
            </button>
          </>
        )}
      </div>

      {multiple && (
        <div className='g-dots'>
          {items.map((_, i) => (
            <button key={i} type='button' className={`g-dot${i === safeIndex ? ' is-active' : ''}`} onClick={() => goTo(i)} aria-label={`Go to image ${i + 1}`} aria-current={i === safeIndex} />
          ))}
        </div>
      )}

      {zoom !== null && imageItems.length > 0 && (
        <Lightbox images={imageItems} index={zoom} onClose={() => setZoom(null)} onIndex={setZoom} />
      )}
    </div>
  );
}
