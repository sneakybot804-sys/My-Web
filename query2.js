const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  // Check if slug "product-xyz-999-unique-final-test" exists
  const product = await prisma.product.findUnique({
    where: { slug: 'product-xyz-999-unique-final-test' }
  });
  console.log('Product with slug product-xyz-999-unique-final-test:', product);
  
  // Also check the slug "test-product"
  const testProduct = await prisma.product.findUnique({
    where: { slug: 'test-product' }
  });
  console.log('Product with slug test-product:', testProduct);
  
  await prisma.$disconnect();
}

main().catch(e => { console.error(e); process.exit(1); });
