import { Tag } from 'lucide-react';
import { formatPrice } from '@/data/products';
import { FREE_SHIPPING_MIN, type Totals } from '@/lib/pricing';

export default function PriceDetails({ totals, couponCode }: { totals: Totals; couponCode?: string }) {
  const { mrp, productDiscount, couponDiscount, delivery, total, savings, itemCount, merchandise } = totals;

  return (
    <div className='co-price'>
      <h3>Price Details</h3>
      <dl>
        <div>
          <dt>MRP</dt>
          <dd>{formatPrice(mrp)}</dd>
        </div>
        <div>
          <dt>Product Discount</dt>
          <dd className='is-green'>{productDiscount > 0 ? `−${formatPrice(productDiscount)}` : formatPrice(0)}</dd>
        </div>
        {couponDiscount > 0 && (
          <div>
            <dt>Coupon Discount{couponCode ? ` (${couponCode})` : ''}</dt>
            <dd className='is-green'>−{formatPrice(couponDiscount)}</dd>
          </div>
        )}
        <div>
          <dt>Delivery Charges</dt>
          <dd className={delivery === 0 ? 'is-green' : ''}>{delivery === 0 ? 'FREE' : formatPrice(delivery)}</dd>
        </div>
        <div className='co-total'>
          <dt>Total Amount</dt>
          <dd>{formatPrice(total)}</dd>
        </div>
      </dl>
      <p className='muted co-tax'>Inclusive of all taxes</p>

      {itemCount > 0 && delivery > 0 && (
        <p className='muted co-tax'>Add {formatPrice(FREE_SHIPPING_MIN - merchandise)} more for free delivery.</p>
      )}

      {savings > 0 && (
        <p className='co-savings'>
          <Tag size={16} aria-hidden /> You are saving {formatPrice(savings)} on this order!
        </p>
      )}
    </div>
  );
}
