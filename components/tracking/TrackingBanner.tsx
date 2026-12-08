import Link from 'next/link';
import SmartImage from '@/components/SmartImage';
import { ORDER_SUCCESS_BANNER_IMAGE } from '@/data/images';

export default function TrackingBanner() {
  return (
    <Link href='/#collection' className='tr-banner' aria-label='Built for the next. VYRO. Shop the collection'>
      <SmartImage src={ORDER_SUCCESS_BANNER_IMAGE} alt='Model in black VYRO streetwear against an architectural background' label='VYRO' />
      <span className='tr-banner-shade' aria-hidden />
      <span className='tr-banner-text'>
        <strong>BUILT<br />FOR THE NEXT.</strong>
        <small>VYRO —</small>
      </span>
    </Link>
  );
}
