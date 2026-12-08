const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  // Check if SKU "VYRO-TEE-BLK-M-001" exists (that's what would be generated for this product)
  const variant = await prisma.productVariant.findUnique({
    where: { sku: 'VYRO-TEE-BLK-M-001' }
  });
  console.log('Variant with SKU VYRO-TEE-BLK-M-001:', variant);
  
  // Check for any variant with this prefix
  const variants = await prisma.productVariant.findMany({
    where: { sku: { startsWith: 'VYRO-TEE-BLK-M-' } }
  });
  console.log('Variants with prefix VYRO-TEE-BLK-M-:', variants);
  
  await prisma.$disconnect();
}

main().catch(e => { console.error(e); process.exit(1); });
