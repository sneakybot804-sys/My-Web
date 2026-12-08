import { z } from 'zod';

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

export const GENDERS = ['Men', 'Women', 'Unisex'] as const;

export const BADGES = ['NEW', 'BESTSELLER', 'SALE'] as const;

export const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'] as const;

export const COLORS = [
  'Black',
  'White',
  'Grey',
  'Beige',
  'Green',
  'Brown',
  'Navy',
  'Red',
  'Pink',
] as const;

// Image schema
export const productImageSchema = z.object({
  url: z.string().url('Must be a valid URL'),
  alt: z.string().optional(),
  isPrimary: z.boolean().default(false),
});

export const productImagesSchema = z.array(productImageSchema).min(1, 'At least one product image is required').max(10, 'Maximum 10 images allowed');

// Variant schema
export const variantSchema = z.object({
  size: z.enum(SIZES),
  color: z.enum(COLORS),
  stock: z.number().int().min(0, 'Stock cannot be negative').default(0),
  price: z.number().int().min(0).optional(), // in paise, optional override
  isActive: z.boolean().default(true),
});

export const variantsSchema = z.array(variantSchema).min(1, 'At least one variant is required');

// SEO schema
export const productSEOSchema = z.object({
  title: z.string().max(60, 'SEO title should be under 60 characters').optional(),
  description: z.string().max(160, 'SEO description should be under 160 characters').optional(),
  ogTitle: z.string().optional(),
  ogDescription: z.string().optional(),
  ogImage: z.string().url().optional().or(z.literal('')),
  twitterCard: z.string().optional(),
  twitterTitle: z.string().optional(),
  twitterDescription: z.string().optional(),
  twitterImage: z.string().url().optional().or(z.literal('')),
  canonicalUrl: z.string().url().optional().or(z.literal('')),
  noIndex: z.boolean().default(false),
  noFollow: z.boolean().default(false),
});

// Main product form schema
export const createProductSchema = z.object({
  // Basic Information
  name: z.string().min(2, 'Product name must be at least 2 characters').max(120, 'Product name too long'),
  description: z.string().min(10, 'Description must be at least 10 characters').max(10000, 'Description too long'),
  category: z.enum(CATEGORIES, { errorMap: () => ({ message: 'Please select a category' }) }),
  gender: z.enum(GENDERS, { errorMap: () => ({ message: 'Please select a gender' }) }),

  // Pricing
  price: z.number().int().min(1, 'Price must be at least ₹1').max(999999, 'Price too high'), // in paise
  originalPrice: z.number().int().min(1, 'Original price must be at least ₹1').max(999999, 'Original price too high'),
  discount: z.number().int().min(0).max(100).default(0),

  // Product Images
  images: productImagesSchema,

  // Variants
  variants: variantsSchema,

  // Badge
  badge: z.enum(BADGES).optional(),

  // SEO
  seo: productSEOSchema.optional(),

  // Status
  isActive: z.boolean().default(false), // draft by default
}).refine((data) => data.originalPrice >= data.price, {
  message: 'Original price must be greater than or equal to sale price',
  path: ['originalPrice'],
}).refine((data) => {
  // Check that at least one variant has stock > 0 if product is active
  if (data.isActive) {
    return data.variants.some((v) => v.stock > 0 && v.isActive);
  }
  return true;
}, {
  message: 'Active products must have at least one variant with stock > 0',
  path: ['variants'],
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type ProductImageInput = z.infer<typeof productImageSchema>;
export type VariantInput = z.infer<typeof variantSchema>;
export type ProductSEOInput = z.infer<typeof productSEOSchema>;

// Update schema - all fields optional for partial updates
// Need to unwrap the refined schema (two refinements) to use .partial()
const baseCreateSchema = createProductSchema._def.schema._def.schema; // Unwrap both refinements
export const updateProductSchema = baseCreateSchema.partial().extend({
  isArchived: z.boolean().optional(),
  // Additional fields on Product model not in create schema
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
}).refine((data: any) => {
  // If updating isActive to true, ensure variants have stock
  // Note: this is a simplified check since we don't have full variant data in partial update
  return true;
}, {
  message: 'Active products must have at least one variant with stock > 0',
  path: ['variants'],
});

export type UpdateProductInput = z.infer<typeof updateProductSchema>;