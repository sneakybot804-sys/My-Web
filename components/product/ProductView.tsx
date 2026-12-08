'use client';

import './product.css';
import { useMemo, useState } from 'react';
import { type ApiProduct } from '@/data/apiProducts';
import { getDetails } from '@/data/productDetails';
import Breadcrumb from './Breadcrumb';
import CompleteTheLook from './CompleteTheLook';
import ProductGallery from './ProductGallery';
import ProductInfo from './ProductInfo';
import RecommendationGrid from './RecommendationGrid';
import ReviewsSection from './ReviewsSection';

interface ProductViewProps {
  product: ApiProduct;
  allProducts?: ApiProduct[];
}

export default function ProductView({ product, allProducts = [] }: ProductViewProps) {
  const details = useMemo(() => getDetails(product), [product]);
  const [color, setColor] = useState(product.colors[0]);
  const [size, setSize] = useState<string | null>(null);
  const [qty, setQty] = useState(1);

  const gallery = details.variantGalleries?.[color] ?? details.gallery;

  return (
    <div className='container pdp'>
      <Breadcrumb product={product} />

      <div className='pdp-grid'>
        <div className='pdp-left'>
          <ProductGallery items={gallery} name={product.name} />
          <CompleteTheLook current={product} color={color} size={size} onColorChange={setColor} allProducts={allProducts} />
        </div>
        <div className='pdp-right'>
          <ProductInfo
            product={product}
            details={details}
            color={color}
            onColor={setColor}
            size={size}
            onSize={setSize}
            qty={qty}
            onQty={setQty}
          />
        </div>
      </div>

      <ReviewsSection product={product} details={details} />
      {allProducts.length > 0 && <RecommendationGrid product={product} allProducts={allProducts} />}
    </div>
  );
}
