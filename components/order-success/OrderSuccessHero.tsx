import Link from 'next/link';
import { ArrowRight, Check } from 'lucide-react';
import SmartImage from '@/components/SmartImage';
import { ORDER_SUCCESS_HERO_IMAGE } from '@/data/images';
import type { DemoOrder } from '@/lib/orders';
import OrderInfoPanel from './OrderInfoPanel';

export default function OrderSuccessHero({ order }: { order: DemoOrder }) {
  return (
    <section className='os-hero' aria-labelledby='os-title'>
      <div className='os-hero-text'>
        <div className='os-check' aria-hidden>
          <Check size={38} strokeWidth={3} />
          <span className='os-dot os-dot-1' />
          <span className='os-dot os-dot-2' />
          <span className='os-dot os-dot-3' />
          <span className='os-dot os-dot-4' />
          <span className='os-dot os-dot-5' />
        </div>

        <h1 id='os-title'>
          ORDER PLACED<br />SUCCESSFULLY!
        </h1>
        <p className='os-thanks'>Thank you for shopping with VYRO.</p>
        <p className='os-lead'>
          Your order has been confirmed and will be processed soon. This is a demo order, so no email or SMS is sent and no payment was taken.
        </p>

        <OrderInfoPanel order={order} />

        <div className='os-actions'>
          <Link href={`/track-order?order=${encodeURIComponent(order.id)}`} className='btn btn-dark os-btn'>
            TRACK MY ORDER <ArrowRight size={16} aria-hidden />
          </Link>
          <Link href='/#collection' className='btn btn-outline os-btn'>CONTINUE SHOPPING</Link>
        </div>
      </div>

      <div className='os-hero-media'>
        <SmartImage src={ORDER_SUCCESS_HERO_IMAGE} alt='Model in a black oversized VYRO T-shirt against concrete architecture' label='VYRO' />
        <div className='os-hero-shade' aria-hidden />
        <div className='os-thank-overlay'>
          <p className='os-script'>Thank You</p>
          <p className='os-caps'>
            FOR BEING A PART<br />OF VYRO
          </p>
        </div>
      </div>
    </section>
  );
}
