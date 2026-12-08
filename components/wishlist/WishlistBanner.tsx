import Link from 'next/link';
import SmartImage from '@/components/SmartImage';
import { ORDER_SUCCESS_BANNER_IMAGE } from '@/data/images';

export default function WishlistBanner() {
  return (
    <Link href='/#collection' className='wl-banner' aria-label='Built for the next. VYRO. Shop the collection'>
      <SmartImage src={ORDER_SUCCESS_BANNER_IMAGE} alt='Model in black VYRO streetwear against an architectural background' label='VYRO' />
      <span className='wl-banner-shade' aria-hidden />
      <span className='wl-banner-left'>
        <strong>BUILT<br />FOR THE NEXT.</strong>
        <small>VYRO —</small>
      </span>
      <span className='wl-banner-right'>YOUR FAVORITE STYLES<br />IN ONE PLACE.</span>
    </Link>
  );
}
