export const CATEGORIES = [
  'T-Shirts',
  'Shirts',
  'Hoodies',
  'Jackets',
  'Bottomwear',
  'Co-ords',
  'Dresses',
  'Accessories',
] as const;
export type Category = (typeof CATEGORIES)[number];

export const GENDERS = ['Men', 'Women', 'Unisex'] as const;
export type Gender = (typeof GENDERS)[number];

export const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'] as const;

export interface ColorOption {
  name: string;
  hex: string;
}

export const COLORS: ColorOption[] = [
  { name: 'Black', hex: '#080808' },
  { name: 'White', hex: '#FFFFFF' },
  { name: 'Grey', hex: '#9CA3AF' },
  { name: 'Beige', hex: '#D6C7A9' },
  { name: 'Green', hex: '#1F4D3A' },
  { name: 'Brown', hex: '#8B5E3C' },
  { name: 'Navy', hex: '#1B2A49' },
  { name: 'Red', hex: '#E53945' },
  { name: 'Pink', hex: '#F4A6B8' },
];

export const MAX_PRICE = 4999;
export const DISCOUNT_TIERS = [10, 20, 30, 50] as const;

export type Badge = 'NEW' | 'BESTSELLER' | 'SALE';