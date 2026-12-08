'use client';

import RecommendedProducts from '@/components/order-success/RecommendedProducts';

/** Reuses the order success recommendations (real catalogue items, size/colour picker before adding to the bag). */
export default function TrackingRecommendations({ exclude }: { exclude: number[] }) {
  return <RecommendedProducts exclude={exclude} />;
}
