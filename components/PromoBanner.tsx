import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { PROMO_IMAGE } from '@/data/images';
import SmartImage from './SmartImage';

export default function PromoBanner() {
  return (
    <section className="promo" aria-label="Promotion">
      <SmartImage src={PROMO_IMAGE} alt="VYRO models in an urban concrete setting" label="VYRO" />
      <div className="promo-shade" />
      <div className="promo-copy">
        <h2>STYLE<br />DOESN&apos;T FOLLOW.</h2>
        <p>Explore the latest collection.</p>
        <Link href="/collection" className="btn btn-dark">
          EXPLORE NOW <ArrowRight size={14} />
        </Link>
      </div>
      <p className="marker marker-promo" aria-hidden>BE<br />BOLD.<br />BE<br />YOU.</p>
    </section>
  );
}
