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

export const productImageSchema = z.object({
  url: z.string().url('Must be a valid image URL'),
  alt: z.string().max(160, 'Image alt text is too long').optional(),
  isPrimary: z.boolean().default(false),
});

export const productImagesSchema = z
  .array(productImageSchema)
  .min(1, 'At least one product image is required')
  .max(10, 'Maximum 10 images allowed');

export const variantSchema = z.object({
  size: z.enum(SIZES),
  color: z.enum(COLORS),
  stock: z
    .number()
    .int('Stock must be a whole number')
    .min(0, 'Stock cannot be negative')
    .default(0),

  /*
   * Admin form values are currently entered in rupees.
   * The API boundary will convert this optional override to paise.
   */
  price: z
    .number()
    .min(1, 'Variant price must be at least ₹1')
    .max(999999, 'Variant price is too high')
    .optional(),

  isActive: z.boolean().default(true),
});

export const variantsSchema = z
  .array(variantSchema)
  .min(1, 'At least one variant is required')
  .superRefine((variants, ctx) => {
    const combinations = new Set<string>();

    variants.forEach((variant, index) => {
      const key = `${variant.size}:${variant.color}`.toLowerCase();

      if (combinations.has(key)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Duplicate ${variant.size} / ${variant.color} variant`,
          path: [index],
        });
      }

      combinations.add(key);
    });
  });

export const productSEOSchema = z.object({
  title: z
    .string()
    .max(60, 'SEO title should be under 60 characters')
    .optional(),

  description: z
    .string()
    .max(160, 'SEO description should be under 160 characters')
    .optional(),

  ogTitle: z.string().max(60, 'Open Graph title is too long').optional(),

  ogDescription: z
    .string()
    .max(200, 'Open Graph description is too long')
    .optional(),

  ogImage: z.string().url('Open Graph image must be a valid URL').optional().or(z.literal('')),

  twitterCard: z.string().optional(),
  twitterTitle: z.string().max(60, 'Twitter title is too long').optional(),

  twitterDescription: z
    .string()
    .max(200, 'Twitter description is too long')
    .optional(),

  twitterImage: z.string().url('Twitter image must be a valid URL').optional().or(z.literal('')),

  canonicalUrl: z.string().url('Canonical URL must be valid').optional().or(z.literal('')),

  noIndex: z.boolean().default(false),
  noFollow: z.boolean().default(false),
});

/*
 * This unrefined schema is intentionally exported.
 * Create and update schemas are derived from it without using Zod's
 * private `_def` implementation.
 *
 * Price values at this validation boundary are entered in rupees.
 * The admin API will convert them to integer paise before Prisma writes.
 */
export const baseProductSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Product name must be at least 2 characters')
    .max(120, 'Product name must be under 120 characters'),

  description: z
    .string()
    .trim()
    .min(10, 'Description must be at least 10 characters')
    .max(10000, 'Description must be under 10,000 characters'),

  category: z.enum(CATEGORIES, {
    errorMap: () => ({ message: 'Please select a category' }),
  }),

  gender: z.enum(GENDERS, {
    errorMap: () => ({ message: 'Please select a gender' }),
  }),

  price: z
    .number()
    .min(1, 'Price must be at least ₹1')
    .max(999999, 'Price is too high'),

  originalPrice: z
    .number()
    .min(1, 'Original price must be at least ₹1')
    .max(999999, 'Original price is too high'),

  discount: z
    .number()
    .int('Discount must be a whole number')
    .min(0, 'Discount cannot be negative')
    .max(100, 'Discount cannot exceed 100%')
    .default(0),

  images: productImagesSchema,
  variants: variantsSchema,
  badge: z.enum(BADGES).optional(),
  seo: productSEOSchema.optional(),
  isActive: z.boolean().default(false),
});

export const createProductSchema = baseProductSchema
  .refine((data) => data.originalPrice >= data.price, {
    message: 'Original price must be greater than or equal to sale price',
    path: ['originalPrice'],
  })
  .refine(
    (data) => {
      if (!data.isActive) return true;

      return data.variants.some(
        (variant) => variant.isActive && variant.stock > 0,
      );
    },
    {
      message: 'Published products need at least one active variant in stock',
      path: ['variants'],
    },
  );

export const updateProductSchema = baseProductSchema
  .partial()
  .extend({
    isArchived: z.boolean().optional(),
    metaTitle: z.string().max(60, 'Meta title is too long').optional(),
    metaDescription: z
      .string()
      .max(160, 'Meta description is too long')
      .optional(),
  })
  .refine(
    (data) => {
      if (data.price === undefined || data.originalPrice === undefined) {
        return true;
      }

      return data.originalPrice >= data.price;
    },
    {
      message: 'Original price must be greater than or equal to sale price',
      path: ['originalPrice'],
    },
  )
  .refine(
    (data) => {
      if (data.isActive !== true || data.variants === undefined) {
        return true;
      }

      return data.variants.some(
        (variant) => variant.isActive && variant.stock > 0,
      );
    },
    {
      message: 'Published products need at least one active variant in stock',
      path: ['variants'],
    },
  );

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type ProductImageInput = z.infer<typeof productImageSchema>;
export type VariantInput = z.infer<typeof variantSchema>;
export type ProductSEOInput = z.infer<typeof productSEOSchema>;