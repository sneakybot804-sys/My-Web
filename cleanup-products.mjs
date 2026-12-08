import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function cleanup() {
  console.log('=== DELETING ALL PRODUCTS ===\n');

  // Delete in correct order due to foreign keys
  // Prisma cascades should handle this, but let's be explicit

  console.log('Deleting ProductVariant records...');
  const deletedVariants = await prisma.productVariant.deleteMany({});
  console.log(`  Deleted ${deletedVariants.count} variants`);

  console.log('Deleting ProductImage records...');
  const deletedImages = await prisma.productImage.deleteMany({});
  console.log(`  Deleted ${deletedImages.count} images`);

  console.log('Deleting ProductSEO records...');
  const deletedSeo = await prisma.productSEO.deleteMany({});
  console.log(`  Deleted ${deletedSeo.count} SEO records`);

  console.log('Deleting Product records...');
  const deletedProducts = await prisma.product.deleteMany({});
  console.log(`  Deleted ${deletedProducts.count} products`);

  console.log('\n=== CLEANUP COMPLETE ===');
  console.log(`Total products removed: ${deletedProducts.count}`);

  // Verify
  const remaining = await prisma.product.count();
  console.log(`Products remaining in database: ${remaining}`);

  await prisma.$disconnect();
}

cleanup().catch(async (e) => {
  console.error('Cleanup failed:', e);
  await prisma.$disconnect();
  process.exit(1);
});