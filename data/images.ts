// All image references live here so they can be swapped for local files
// (e.g. /images/hero.jpg in /public) later without touching components.
// Every <SmartImage> shows a styled fallback if a URL fails to load.

// Use local images from /public/images folder
// Fallback to Unsplash for development if local images don't exist
export const localImage = (path: string): string => `/images${path}`;
export const unsplash = (id: string, width = 900): string =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=80`;

// Hero & Promo banners
export const HERO_IMAGE = localImage('/hero-banner.jpg');
export const PROMO_IMAGE = localImage('/promo-banner.jpg');
export const CHECKOUT_BANNER_IMAGE = localImage('/checkout-banner.jpg');
export const ORDER_SUCCESS_HERO_IMAGE = localImage('/order-success-hero.jpg');
export const ORDER_SUCCESS_BANNER_IMAGE = localImage('/order-success-banner.jpg');
export const TRACKING_PACKAGE_IMAGE = localImage('/tracking-package.jpg');

// Keyed by the category strip label.
export const CATEGORY_IMAGES: Record<string, string | null> = {
  ALL: null,
  MEN: localImage('/category-men.jpg'),
  WOMEN: localImage('/category-women.jpg'),
  OVERSIZED: localImage('/category-oversized.jpg'),
  'T-SHIRTS': localImage('/category-tshirts.jpg'),
  SHIRTS: localImage('/category-shirts.jpg'),
  HOODIES: localImage('/category-hoodies.jpg'),
  BOTTOMWEAR: localImage('/category-bottomwear.jpg'),
  JACKETS: localImage('/category-jackets.jpg'),
  'CO-ORDS': localImage('/category-coords.jpg'),
  DRESSES: localImage('/category-dresses.jpg'),
  ACCESSORIES: localImage('/category-accessories.jpg'),
};

/**
 * @deprecated PRODUCT_IMAGES was demo data. Products now use database images.
 * This is kept for any legacy references during migration.
 */
export const PRODUCT_IMAGES: Record<number, string> = {};

export function getProductImage(id: number): string {
  return PRODUCT_IMAGES[id] ?? localImage('/product-placeholder.jpg.svg');
}
