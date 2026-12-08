const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function verify() {
  const products = await prisma.product.count();
  const images = await prisma.productImage.count();
  const variants = await prisma.productVariant.count();
  const seo = await prisma.productSEO.count();

  console.log('=== VERIFICATION ===');
  console.log(`Products: ${products}`);
  console.log(`Images: ${images}`);
  console.log(`Variants: ${variants}`);
  console.log(`SEO: ${seo}`);

  if (products === 0 && images === 0 && variants === 0 && seo === 0) {
    console.log('\n✅ DATABASE IS CLEAN - Ready for genuine products from zero');
  } else {
    console.log('\n❌ DATABASE NOT EMPTY');
  }

  await prisma.$disconnect();
}

verify().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
});