import Link from 'next/link';
import SmartImage from '@/components/SmartImage';
import { CHECKOUT_BANNER_IMAGE } from '@/data/images';

export default function CampaignBanner() {
  return (
    <Link href='/#collection' className='co-banner' aria-label='Built for the next. VYRO. Shop the collection'>
      <SmartImage src={CHECKOUT_BANNER_IMAGE} alt='Model in a black VYRO T-shirt against concrete architecture' label='VYRO' />
      <span className='co-banner-shade' aria-hidden />
      <span className='co-banner-text'>
        <strong>BUILT FOR<br />THE NEXT.</strong>
        <small>VYRO —</small>
      </span>
    </Link>
  );
}
