import { PrismaClient } from '@prisma/client';
import { PRODUCTS } from '../data/products';
import { slugify, generateUniqueSlug } from '../lib/utils/slugify';
import { generateVariantSKUs } from '../lib/utils/sku';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database with demo products (idempotent)...');

  for (const product of PRODUCTS) {
    // Check if product already exists by name
    const existingProduct = await prisma.product.findFirst({
      where: { name: product.name },
    });

    if (existingProduct) {
      console.log(`⏭️  Skipping (already exists): ${product.name}`);
      continue;
    }

    // Generate unique slug
    const baseSlug = slugify(product.name);
    const slug = await generateUniqueSlug(baseSlug, async (s) => {
      const existing = await prisma.product.findUnique({ where: { slug: s } });
      return !!existing;
    });

    // Create product with all relations
    await prisma.$transaction(async (tx) => {
      // Create product
      const newProduct = await tx.product.create({
        data: {
          name: product.name,
          slug,
          description: `${product.name} - Premium quality ${product.category.toLowerCase()} for ${product.gender.toLowerCase()}.`,
          category: product.category,
          gender: product.gender,
          price: product.price * 100, // convert to paise
          originalPrice: product.originalPrice * 100,
          discount: product.discount,
          badge: product.badge,
          isActive: product.inStock,
          isArchived: !product.inStock,
        },
      });

      // Create primary image
      await tx.productImage.create({
        data: {
          productId: newProduct.id,
          url: product.image,
          alt: product.name,
          isPrimary: true,
          sortOrder: 0,
        },
      });

      // Generate SKUs for variants using the new product's ID
      const skuMap = generateVariantSKUs(product.category, product.colors, product.sizes, newProduct.id);

      // Create variants
      for (const size of product.sizes) {
        for (const color of product.colors) {
          const sku = skuMap[color]?.[size] ??
            `VYRO-${product.category.slice(0,3).toUpperCase()}-${color.slice(0,3).toUpperCase()}-${size}-001`;

          await tx.productVariant.create({
            data: {
              productId: newProduct.id,
              size,
              color,
              sku,
              stock: product.inStock ? 10 : 0,
              isActive: product.inStock,
            },
          });
        }
      }

      // Create basic SEO
      await tx.productSEO.create({
        data: {
          productId: newProduct.id,
          title: product.name,
          description: `${product.name} - Buy premium ${product.category.toLowerCase()} online at VYRO.`,
          twitterCard: 'summary_large_image',
          noIndex: false,
          noFollow: false,
        },
      });

      console.log(`✅ Created: ${product.name} (${slug})`);
    });
  }

  console.log('🎉 Seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });