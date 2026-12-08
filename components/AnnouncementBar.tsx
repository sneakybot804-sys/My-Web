'use client';

import { useEffect, useState } from 'react';
import { Flame, RotateCcw, Truck } from 'lucide-react';

const ITEMS = [
  { icon: Truck, text: 'Free Shipping on orders above ₹999' },
  { icon: Flame, text: 'New Season Collection — Up to 50% Off' },
  { icon: RotateCcw, text: 'Easy Returns within 7 Days' },
];

export default function AnnouncementBar() {
  const [active, setActive] = useState(0);

  // On mobile only the active message is shown (see CSS); desktop shows all three.
  useEffect(() => {
    const t = setInterval(() => setActive((v) => (v + 1) % ITEMS.length), 3500);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="announce">
      <div className="announce-inner">
        {ITEMS.map((item, i) => {
          const Icon = item.icon;
          return (
            <div key={item.text} className={`announce-item${i === active ? ' is-active' : ''}`}>
              <Icon size={13} aria-hidden />
              <span>{item.text}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
