import Link from 'next/link';
import { Headset, Lock } from 'lucide-react';

export default function CheckoutHeader() {
  return (
    <header className='co-header'>
      <div className='co-header-row'>
        <Link href='/' className='co-logo' aria-label='VYRO home'>
          VYRO
        </Link>

        <div className='co-secure'>
          <Lock size={20} aria-hidden />
          <div>
            <h1>Secure Checkout</h1>
            <p>Your information is safe with us</p>
          </div>
        </div>

        <div className='co-help'>
          <Headset size={22} aria-hidden />
          <div>
            <p className='co-help-title'>Need Help?</p>
            <Link href='/contact'>Contact Support</Link>
          </div>
        </div>
      </div>
    </header>
  );
}
