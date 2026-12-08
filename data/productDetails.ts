import { type ApiProduct } from './apiProducts';

export type GalleryItem =
  | { type: 'image'; src: string; alt: string }
  | { type: 'video'; alt: string };

export interface CustomerPhoto {
  src: string;
  alt: string;
}

export interface SampleReview {
  id: string;
  name: string;
  rating: number;
  title: string;
  body: string;
  date: string;
}

export interface ProductDetails {
  tagline: string;
  gallery: GalleryItem[];
  /** Optional per-colour galleries. When a colour has no entry the default gallery is used. */
  variantGalleries?: Record<string, GalleryItem[]>;
  /** Illustrative demo inventory. There is no real inventory service. */
  stock?: number;
  description: string;
  material: string;
  care: string[];
  fit: string;
  /** Product ids shown in Complete The Look (the current product comes first). */
  lookIds: number[];
  relatedIds: number[];
  reviews: {
    /** Percentages for 5, 4, 3, 2, 1 stars. Sample data. */
    distribution: number[];
    photos: CustomerPhoto[];
    morePhotos: number;
    samples: SampleReview[];
  };
}

/** Minimal product shape needed by getDetails - works for both ApiProduct and legacy Product. */
export interface ProductForDetails {
  id: number;
  name: string;
  image: string;
  colors: string[];
  sizes: string[];
  category: string;
  gender: string;
  inStock: boolean;
  price: number;
  originalPrice: number;
  discount: number;
  rating: number;
  reviews: number;
  badge?: string;
  oversized: boolean;
  bestseller: boolean;
  addedDaysAgo: number;
}

const SAMPLE_REVIEWS: SampleReview[] = [
  { id: 's1', name: 'Aarav M.', rating: 5, title: 'Perfect oversized fit', body: 'Heavy fabric, great drape and the logo is subtle. Sizing is true to the oversized look.', date: '12 Sep 2026' },
  { id: 's2', name: 'Riya S.', rating: 5, title: 'Worth the price', body: 'Wore it the same day it arrived. Colour matches the photos and it has not shrunk after a wash.', date: '28 Aug 2026' },
  { id: 's3', name: 'Kabir T.', rating: 4, title: 'Great everyday tee', body: 'Comfortable and looks premium. I would size down if you prefer a regular fit.', date: '03 Aug 2026' },
];

/**
 * Everything the product page needs beyond the catalogue fields.
 * This function provides minimal defaults when database product doesn't have extended details.
 * In production, this data should come from the database (product meta, reviews, related products).
 */
export function getDetails(product: ProductForDetails): ProductDetails {
  return {
    tagline: 'Premium streetwear essentials by VYRO.',
    gallery: [{ type: 'image', src: product.image, alt: product.name }],
    description: `${product.name} from VYRO. Premium streetwear built for everyday wear.`,
    material: 'Premium fabric blend',
    care: ['Wash with similar colours', 'Do not use harsh bleach', 'Dry in shade'],
    fit: 'True to size.',
    lookIds: [product.id],
    relatedIds: [],
    reviews: {
      distribution: [70, 20, 6, 2, 2],
      photos: [],
      morePhotos: 0,
      samples: SAMPLE_REVIEWS,
    },
  };
}
