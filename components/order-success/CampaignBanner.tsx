import Link from 'next/link';
import SmartImage from '@/components/SmartImage';
import { ORDER_SUCCESS_BANNER_IMAGE } from '@/data/images';

export default function CampaignBanner() {
  return (
    <section className='os-banner' aria-label='VYRO campaign'>
      <SmartImage src={ORDER_SUCCESS_BANNER_IMAGE} alt='Model in a black VYRO streetwear outfit in an urban setting' label='VYRO' />
      <div className='os-banner-shade' aria-hidden />
      <div className='os-banner-left'>
        <h2>BUILT<br />FOR THE NEXT.</h2>
        <p>VYRO —</p>
      </div>
      <div className='os-banner-right'>
        <p>PREMIUM ESSENTIALS<br />FOR EVERY STORY.</p>
        <Link href='/#collection' className='btn os-banner-btn'>EXPLORE COLLECTION</Link>
      </div>
    </section>
  );
}
