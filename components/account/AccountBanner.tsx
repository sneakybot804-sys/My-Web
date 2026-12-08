import Link from 'next/link';
import SmartImage from '@/components/SmartImage';
import { ORDER_SUCCESS_BANNER_IMAGE } from '@/data/images';

export default function AccountBanner() {
  return (
    <Link href='/#collection' className='ac-banner' aria-label='Built for the next. VYRO. Shop the collection'>
      <SmartImage src={ORDER_SUCCESS_BANNER_IMAGE} alt='Model in black VYRO streetwear against an architectural background' label='VYRO' />
      <span className='ac-banner-shade' aria-hidden />
      <span className='ac-banner-left'>
        <strong>BUILT<br />FOR THE NEXT.</strong>
        <small>VYRO —</small>
      </span>
      <span className='ac-banner-right'>PREMIUM ESSENTIALS<br />FOR EVERY STORY.</span>
    </Link>
  );
}
