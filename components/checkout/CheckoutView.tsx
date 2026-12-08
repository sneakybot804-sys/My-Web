'use client';

import './checkout.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, ArrowRight, Loader2, Lock } from 'lucide-react';
import SidePanel from '@/components/SidePanel';
import { useShop } from '@/context/ShopContext';
import type { Coupon } from '@/data/coupons';
import {
  FIELD_ORDER,
  INITIAL_VALUES,
  validate,
  type CheckoutValues,
  type FieldErrors,
  type FieldName,
} from '@/lib/checkoutValidation';
import {
  clearSavedAddress,
  generateOrderId,
  loadSavedAddress,
  saveOrder,
  storeAddress,
  type DemoOrder,
} from '@/lib/orders';
import { calcTotals } from '@/lib/pricing';
import { useProductsByIds } from '@/lib/fetchProducts';
import { formatPrice } from '@/lib/format';
import AddressForm from './AddressForm';
import CampaignBanner from './CampaignBanner';
import CheckoutHeader from './CheckoutHeader';
import CheckoutProgress from './CheckoutProgress';
import ContactForm from './ContactForm';
import CouponForm from './CouponForm';
import OrderSummary from './OrderSummary';
import PaymentMethodSelector, { PAYMENT_LABELS } from './PaymentMethodSelector';
import PriceDetails from './PriceDetails';
import SecureInfo from './SecureInfo';
import ServiceBenefits from './ServiceBenefits';

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export default function CheckoutView() {
  const router = useRouter();
  const { cart, panel, setPanel, removeFromCart, hydrated } = useShop();

  const [mounted, setMounted] = useState(false);
  const [values, setValues] = useState<CheckoutValues>(INITIAL_VALUES);
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [processing, setProcessing] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Delivery mobile mirrors the contact mobile until the user edits it themselves.
  const phoneManual = useRef(false);
  const submitting = useRef(false);

  useEffect(() => {
    setMounted(true);
    const saved = loadSavedAddress();
    if (saved) {
      phoneManual.current = saved.phone !== saved.contactPhone;
      setValues((prev) => ({ ...prev, ...saved, saveAddress: true }));
    }
  }, []);

  // Use API products for cart lines instead of legacy getProduct() from empty array
  const productIds = useMemo(() => cart.map((item) => item.productId), [cart]);
  const { productsMap, isLoading } = useProductsByIds(productIds);
  const lines = useMemo(() =>
    cart.flatMap((item) => {
      const product = productsMap.get(item.productId);
      if (!product) return [];
      return [{
        productId: product.id,
        name: product.name,
        image: product.image,
        color: item.color,
        size: item.size,
        qty: item.qty,
        price: product.price,
        originalPrice: Math.max(product.originalPrice, product.price),
        category: product.category,
      }];
    })
  , [cart, productsMap]);
  const totals = useMemo(() => calcTotals(lines, coupon), [lines, coupon]);

  const allErrors = useMemo(() => validate(values), [values]);
  const errors: FieldErrors = {};
  FIELD_ORDER.forEach((f) => {
    if ((submitted || touched[f]) && allErrors[f]) errors[f] = allErrors[f];
  });

  const onChange = <K extends keyof CheckoutValues>(field: K, value: CheckoutValues[K]) => {
    setValues((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'contactPhone' && !phoneManual.current) next.phone = String(value);
      return next;
    });
    if (field === 'phone') phoneManual.current = String(value) !== '';
  };

  const onBlur = (field: FieldName) => setTouched((prev) => ({ ...prev, [field]: true }));

  const placeOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting.current) return;
    setSubmitted(true);
    setFormError(null);

    if (lines.length === 0) {
      setFormError('Your bag is empty. Add items before placing an order.');
      return;
    }

    const firstInvalid = FIELD_ORDER.find((f) => allErrors[f]);
    if (firstInvalid) {
      const el = document.getElementById(`co-${firstInvalid}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el?.focus({ preventScroll: true });
      return;
    }

    submitting.current = true;
    setProcessing(true);
    try {
      await wait(900); // simulated processing time
      const order: DemoOrder = {
        id: generateOrderId(),
        createdAt: new Date().toISOString(),
        demo: true,
        status: 'confirmed',
        paymentMethod: values.payment,
        contact: { mobile: values.contactPhone, email: values.email.trim() || undefined },
        address: {
          fullName: values.fullName.trim(),
          mobile: values.phone,
          pincode: values.pincode,
          house: values.house.trim(),
          area: values.area.trim(),
          landmark: values.landmark.trim() || undefined,
          city: values.city.trim(),
          state: values.state,
          type: values.addressType,
        },
        items: lines.map((l) => ({
          productId: l.productId,
          name: l.name,
          image: l.image,
          color: l.color,
          size: l.size,
          qty: l.qty,
          price: l.price,
          originalPrice: l.originalPrice,
        })),
        totals: {
          mrp: totals.mrp,
          merchandise: totals.merchandise,
          productDiscount: totals.productDiscount,
          couponDiscount: totals.couponDiscount,
          delivery: totals.delivery,
          total: totals.total,
          savings: totals.savings,
        },
        coupon: coupon && totals.couponDiscount > 0 ? { code: coupon.code, discount: totals.couponDiscount } : undefined,
      };

      // Throws if storage is unavailable. The cart is only cleared after this succeeds.
      saveOrder(order);
      lines.forEach((l) => removeFromCart(l.productId, l.color, l.size));

      // The address is a convenience: a failure here must not block or repeat the order.
      try {
        if (values.saveAddress) storeAddress(values);
        else clearSavedAddress();
      } catch {
        /* ignore */
      }

      router.push(`/order-success?order=${encodeURIComponent(order.id)}`);
    } catch {
      setFormError('We could not create your demo order. Please check that browser storage is available and try again.');
      submitting.current = false;
      setProcessing(false);
    }
  };

  const buttonLabel = () => {
    if (processing) return 'PROCESSING...';
    const amount = formatPrice(totals.total);
    return values.payment === 'upi' ? `PAY ${amount}` : `PAY ${amount} WITH ${PAYMENT_LABELS[values.payment]}`;
  };

  // submitting.current stays true once an order is saved, so the emptied cart does not flash an error.
  // Also check hydrated to prevent flash while localStorage loads
  const empty = mounted && hydrated && lines.length === 0 && !submitting.current && !isLoading;

  return (
    <div className='co-page'>
      <CheckoutHeader />
      <CheckoutProgress reached={2} />

      <div className='co-wrap'>
        <form className='co-main' onSubmit={placeOrder} noValidate>
          <ContactForm values={values} errors={errors} onChange={onChange} onBlur={onBlur} />
          <AddressForm values={values} errors={errors} onChange={onChange} onBlur={onBlur} />
          <PaymentMethodSelector value={values.payment} onChange={(v) => onChange('payment', v)} />

          {isLoading && (
            <div className='co-loading' role='status' aria-live='polite'>
              <Loader2 size={24} className='co-spin' aria-hidden />
              <span>Loading your bag...</span>
            </div>
          )}

          {(formError || empty) && (
            <p className='co-error co-form-error' role='alert'>
              <AlertCircle size={15} aria-hidden /> {formError ?? 'Your bag is empty. Add items before placing an order.'}
            </p>
          )}

          <button type='submit' className='btn btn-dark co-pay' disabled={processing || empty || isLoading}>
            {processing ? <Loader2 size={18} className='co-spin' aria-hidden /> : <Lock size={18} aria-hidden />}
            {buttonLabel()}
            {!processing && <ArrowRight size={18} aria-hidden />}
          </button>
          <p className='co-demo'>Demo order confirmation. No real payment is processed and no money is charged.</p>

          <p className='co-terms'>
            By placing this order, you agree to VYRO&apos;s <Link href='/terms'>Terms of Service</Link> and{' '}
            <Link href='/privacy'>Privacy Policy</Link>.
          </p>
        </form>

        <aside className='co-side'>
          <div className='co-summary co-card'>
            <OrderSummary lines={lines} itemCount={totals.itemCount} onEditBag={() => setPanel('bag')} />
            {lines.length > 0 && (
              <>
                <CouponForm
                  applied={coupon}
                  issue={totals.couponIssue}
                  discount={totals.couponDiscount}
                  lines={lines}
                  onApply={setCoupon}
                  onRemove={() => setCoupon(null)}
                />
                <PriceDetails totals={totals} couponCode={coupon?.code} />
              </>
            )}
          </div>

          <div className='co-extra'>
            <ServiceBenefits />
            <CampaignBanner />
            <SecureInfo />
          </div>
        </aside>
      </div>

      {panel && <SidePanel kind={panel} onClose={() => setPanel(null)} />}
    </div>
  );
}
