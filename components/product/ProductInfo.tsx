'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, BadgeCheck, Heart, Minus, Package, Plus, ShieldCheck, ShoppingBag, Truck } from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { formatPrice } from '@/lib/format';
import { type ApiProduct } from '@/data/apiProducts';
import type { ProductDetails } from '@/data/productDetails';
import ColorSelector from './ColorSelector';
import DeliveryChecker from './DeliveryChecker';
import ProductAccordion from './ProductAccordion';
import SizeSelector from './SizeSelector';
import Stars from './Stars';

interface ProductInfoProps {
  product: ApiProduct;
  details: ProductDetails;
  color: string;
  onColor: (color: string) => void;
  size: string | null;
  onSize: (size: string) => void;
  qty: number;
  onQty: (qty: number) => void;
}

const BENEFITS = [
  { icon: Truck, title: 'Free Shipping', text: 'Above ₹999' },
  { icon: Package, title: 'Easy Returns', text: 'Within 7 Days' },
  { icon: ShieldCheck, title: 'Secure Payments', text: '100% Safe' },
  { icon: BadgeCheck, title: 'Quality Checked', text: 'Premium Fabric' },
];

export default function ProductInfo({ product, details, color, onColor, size, onSize, qty, onQty }: ProductInfoProps) {
  const router = useRouter();
  const { addToCart, toggleWishlist, isWished, showToast } = useShop();
  const [sizeError, setSizeError] = useState(false);

  const wished = isWished(product.id);
  const maxQty = details.stock ?? 10;
  const lowStock = details.stock !== undefined && details.stock <= 10;

  const requireSize = (): string | null => {
    if (size) return size;
    setSizeError(true);
    showToast('Please select a size');
    document.getElementById('size-select')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return null;
  };

  const pickSize = (s: string) => {
    onSize(s);
    setSizeError(false);
  };

  const handleAdd = () => {
    const s = requireSize();
    if (!s) return;
    addToCart(product.id, color, { size: s, qty });
  };

  const handleBuyNow = () => {
    const s = requireSize();
    if (!s) return;
    addToCart(product.id, color, { size: s, qty, silent: true });
    router.push('/checkout');
  };

  const scrollToReviews = () =>
    document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <div className='info'>
      {product.badge && <span className='pdp-badge'>{product.badge}</span>}
      <h1 className='pdp-title'>{product.name}</h1>
      <p className='pdp-tagline'>{details.tagline}</p>

      <div className='pdp-rating'>
        <Stars value={product.rating} size={16} />
        <strong>{product.rating}</strong>
        <button type='button' className='text-link' onClick={scrollToReviews}>
          ({product.reviews} Reviews)
        </button>
      </div>

      <div className='pdp-price'>
        <strong className='now'>{formatPrice(product.price)}</strong>
        <s>{formatPrice(product.originalPrice)}</s>
        <span className='off'>{product.discount}% OFF</span>
      </div>
      <p className='muted note'>Inclusive of all taxes</p>

      <ColorSelector colors={product.colors} value={color} onChange={onColor} />
      <SizeSelector sizes={product.sizes} value={size} onChange={pickSize} error={sizeError} />

      <div className='stock'>
        {product.inStock ? (
          <>
            <span className='stock-ok'>
              <span className='stock-dot' aria-hidden /> In Stock
            </span>
            {lowStock && <span className='stock-low'>Only {details.stock} left</span>}
          </>
        ) : (
          <span className='stock-low'>Out of Stock</span>
        )}
      </div>
      {product.inStock && details.stock !== undefined && <p className='muted note'>Illustrative demo inventory.</p>}

      <div className='buy-row'>
        <div className='qty-box' role='group' aria-label='Quantity'>
          <button type='button' onClick={() => onQty(Math.max(1, qty - 1))} disabled={qty <= 1} aria-label='Decrease quantity'>
            <Minus size={16} />
          </button>
          <span aria-live='polite'>{qty}</span>
          <button type='button' onClick={() => onQty(Math.min(maxQty, qty + 1))} disabled={qty >= maxQty} aria-label='Increase quantity'>
            <Plus size={16} />
          </button>
        </div>
        <button type='button' className='btn btn-dark add-btn' onClick={handleAdd} disabled={!product.inStock}>
          {product.inStock ? 'ADD TO BAG' : 'SOLD OUT'} <ShoppingBag size={16} aria-hidden />
        </button>
        <button
          type='button'
          className={`wish-square${wished ? ' is-on' : ''}`}
          aria-pressed={wished}
          aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
          onClick={() => toggleWishlist(product.id)}
        >
          <Heart size={20} fill={wished ? 'currentColor' : 'none'} />
        </button>
      </div>

      <button type='button' className='btn btn-outline buy-now' onClick={handleBuyNow} disabled={!product.inStock}>
        BUY IT NOW <ArrowRight size={16} aria-hidden />
      </button>

      <DeliveryChecker />

      <ul className='benefits'>
        {BENEFITS.map(({ icon: Icon, title, text }) => (
          <li key={title}>
            <Icon size={24} strokeWidth={1.5} aria-hidden />
            <strong>{title}</strong>
            <span>{text}</span>
          </li>
        ))}
      </ul>

      <ProductAccordion product={product} details={details} />
    </div>
  );
}
