'use client';

import { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { DELIVERY_WINDOW } from '@/lib/delivery';

// Draft answers. They are not confirmed store policy until the policy pages are published.
const FAQS = [
  {
    q: 'How long does delivery take?',
    a: `Delivery is estimated at ${DELIVERY_WINDOW.minDays} to ${DELIVERY_WINDOW.maxDays} days from the order date, depending on your location. This is an estimate, not a guaranteed delivery date.`,
  },
  {
    q: 'Can I cancel my order?',
    a: 'You can ask to cancel an order before it ships. Use "I want to cancel my order" under Need Help. Once an order has shipped it can no longer be cancelled, but you can request a return after delivery.',
  },
  {
    q: 'How do I return my order?',
    a: 'Easy returns are planned within 7 days of delivery for unused items with tags attached. After delivery, use "I want to return my order" under Need Help.',
  },
  {
    q: 'What if I receive a wrong item?',
    a: 'Tell us as soon as possible after delivery. Use "I received a wrong item" under Need Help and describe what you received.',
  },
];

export default function TrackingFaq() {
  const baseId = useId();
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section className='tr-card' aria-labelledby='tr-faq-title'>
      <h2 id='tr-faq-title'>Frequently Asked Questions</h2>

      <div className='tr-faq'>
        {FAQS.map((item, i) => {
          const isOpen = open === i;
          const panelId = `${baseId}-panel-${i}`;
          const buttonId = `${baseId}-button-${i}`;
          return (
            <div key={item.q} className='tr-faq-item'>
              <h3>
                <button id={buttonId} type='button' className='tr-faq-head' aria-expanded={isOpen} aria-controls={panelId} onClick={() => setOpen(isOpen ? null : i)}>
                  {item.q}
                  <ChevronDown size={18} aria-hidden className={isOpen ? 'is-open' : ''} />
                </button>
              </h3>
              <div id={panelId} role='region' aria-labelledby={buttonId} className={`tr-faq-panel${isOpen ? ' is-open' : ''}`} inert={!isOpen}>
                <p>{item.a}</p>
              </div>
            </div>
          );
        })}
      </div>
      <p className='muted tr-note-text'>Draft answers. They become official once the store policy pages are published.</p>
    </section>
  );
}
