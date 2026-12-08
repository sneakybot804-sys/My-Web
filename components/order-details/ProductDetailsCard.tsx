'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';
import SmartImage from '@/components/SmartImage';
import { getDetails } from '@/data/productDetails';
import { formatPrice } from '@/lib/format';
import type { DemoOrder } from '@/lib/orders';
import { useProductsByIds } from '@/lib/fetchProducts';
import type { ApiProduct } from '@/data/apiProducts';

interface ProductDetailsCardProps {
  order: DemoOrder;
  returnable: boolean;
  onBuyAgain: () => void;
  onReturn: () => void;
}

export default function ProductDetailsCard({ order, returnable, onBuyAgain, onReturn }: ProductDetailsCardProps) {
  // Fetch product data for slugs
  const productIds = useMemo(() => order.items.map((item) => item.productId), [order.items]);
  const { productsMap } = useProductsByIds(productIds);

  const getProductLink = (productId: number) => {
    const product = productsMap.get(productId);
    return product?.slug ? `/products/${product.slug}` : `/product/${productId}`;
  };

  const getProductDescription = (productId: number) => {
    const product = productsMap.get(productId);
    if (!product) return undefined;
    const details = getDetails(product);
    return details.description;
  };

  return (
    <section className="od-card" aria-labelledby="od-products-title">
      <h2 id="od-products-title">Product Details</h2>

      <ul className="od-items">
        {order.items.map((item) => {
          const description = getProductDescription(item.productId);
          const off = item.originalPrice > item.price ? Math.round((1 - item.price / item.originalPrice) * 100) : 0;
          const productLink = getProductLink(item.productId);
          return (
            <li key={`${item.productId}-${item.color}-${item.size ?? 'none'}`} className="od-item">
              <div className="od-thumb">
                <SmartImage src={item.image} alt={item.name} label={item.name} />
              </div>
              <div className="od-item-body">
                <Link href={productLink} className="od-item-name">{item.name}</Link>
                {description && <p className="muted od-item-desc">{description}</p>}
                <div className="od-price">
                  <strong>{formatPrice(item.price)}</strong>
                  {off > 0 && (
                    <>
                      <s>{formatPrice(item.originalPrice)}</s>
                      <span className="od-off">{off}% OFF</span>
                    </>
                  )}
                </div>
                <ul className="od-chips">
                  <li>Color: {item.color}</li>
                  {item.size && <li>Size: {item.size}</li>}
                  <li>Qty: {item.qty}</li>
                </ul>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="od-product-actions">
        <button type="button" className="btn btn-dark od-full" onClick={onBuyAgain}>
          <ShoppingBag size={16} aria-hidden /> Buy Again
        </button>
        {returnable && (
          <button type="button" className="btn btn-outline od-full" onClick={onReturn}>
            Return / Exchange
          </button>
        )}
      </div>
    </section>
  );
}