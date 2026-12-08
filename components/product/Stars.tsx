import { Star } from 'lucide-react';

/** Gold star row. Decorative: the numeric rating is always shown next to it. */
export default function Stars({ value, size = 14 }: { value: number; size?: number }) {
  const filled = Math.round(value);
  return (
    <span className='stars' aria-hidden>
      {[0, 1, 2, 3, 4].map((i) => (
        <Star key={i} size={size} fill={i < filled ? 'currentColor' : 'none'} />
      ))}
    </span>
  );
}
