'use client';

import { AlertTriangle, ChevronRight, MapPin, RotateCcw, XCircle, type LucideIcon } from 'lucide-react';
import { TOPIC_LABEL, type SupportTopic } from './SupportModal';

const TOPICS: Array<{ topic: SupportTopic; icon: LucideIcon }> = [
  { topic: 'where', icon: MapPin },
  { topic: 'cancel', icon: XCircle },
  { topic: 'wrong', icon: AlertTriangle },
  { topic: 'return', icon: RotateCcw },
];

export default function OrderHelpCard({ onSupport }: { onSupport: (topic: SupportTopic) => void }) {
  return (
    <section className='tr-card' aria-labelledby='tr-help-title'>
      <h2 id='tr-help-title'>Need Help?</h2>
      <p className='muted tr-card-sub'>We&apos;re here to help you with your order.</p>

      <ul className='tr-topics'>
        {TOPICS.map(({ topic, icon: Icon }) => (
          <li key={topic}>
            <button type='button' className='tr-topic' onClick={() => onSupport(topic)}>
              <span><Icon size={18} aria-hidden /> {TOPIC_LABEL[topic]}</span>
              <ChevronRight size={16} aria-hidden />
            </button>
          </li>
        ))}
      </ul>

      <button type='button' className='btn btn-outline tr-card-btn' onClick={() => onSupport('general')}>
        CONTACT SUPPORT
      </button>
    </section>
  );
}
