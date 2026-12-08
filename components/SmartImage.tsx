'use client';

import { useEffect, useRef, useState } from 'react';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  /** Text shown inside the fallback tile when the image cannot load. */
  label?: string;
}

/** <img> with object-fit: cover and a styled fallback instead of a broken-image icon. */
export default function SmartImage({ src, alt, className = '', label }: SmartImageProps) {
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);

  // Catches images that failed before React hydrated (onError would have been missed).
  useEffect(() => {
    const el = ref.current;
    if (el && el.complete && el.naturalWidth === 0) setFailed(true);
  }, []);

  if (failed) {
    return (
      <div className={`img-fallback ${className}`} role="img" aria-label={alt}>
        <span>{label ?? alt}</span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      src={src}
      alt={alt}
      className={`img-cover ${className}`}
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}
