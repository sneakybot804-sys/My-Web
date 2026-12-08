const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function audit() {
  console.log('=== VYRO DATABASE PRODUCT AUDIT ===\n');
  
  // 1. Get all products with full relations
  const products = await prisma.product.findMany({
    include: {
      images: true,
      variants: true,
      seo: true,
    },
    orderBy: { createdAt: 'asc' }
  });
  
  console.log(`TOTAL PRODUCTS IN DATABASE: ${products.length}\n`);
  
  // 2. Load seed data for comparison
  const { PRODUCTS: seedProducts } = require('./data/products');
  const seedNames = seedProducts.map(p => p.name);
  console.log(`SEED PRODUCTS (from data/products.ts): ${seedNames.length}`);
  seedNames.forEach(n => console.log(`  - ${n}`));
  console.log('');
  
  // 3. Identify test products (created during testing)
  const testProductNames = [
    'Test Product',
    'Test Product New',
    'Test Product Unique White XYZ',
    'Test Product Unique Black XYZ 4',
    'Test Product Green Navy Red 5'
  ];
  
  // 4. Categorize each product
  console.log('=== PRODUCT CATEGORIZATION ===\n');
  
  const categories = {
    seeded: [],
    test: [],
    uncertain: [],
    genuine: []
  };
  
  for (const p of products) {
    const isSeed = seedNames.includes(p.name);
    const isTest = testProductNames.includes(p.name);
    
    let category = 'uncertain';
    if (isTest) category = 'test';
    else if (isSeed) category = 'seeded';
    else category = 'genuine';
    
    categories[category].push(p);
    
    console.log(`ID: ${p.id.toString().padStart(3)} | ${category.toUpperCase().padEnd(9)} | ${p.name}`);
    console.log(`  Slug: ${p.slug}`);
    console.log(`  Created: ${p.createdAt.toISOString()}`);
    console.log(`  isActive: ${p.isActive} | isArchived: ${p.isArchived}`);
    console.log(`  Images: ${p.images.length} | Variants: ${p.variants.length} | SEO: ${p.seo ? 'yes' : 'no'}`);
    if (p.variants.length > 0) {
      const skus = p.variants.map(v => v.sku).join(', ');
      console.log(`  SKUs: ${skus}`);
    }
    console.log('');
  }
  
  // 5. Summary
  console.log('=== SUMMARY ===');
  console.log(`Seeded (from data/products.ts): ${categories.seeded.length}`);
  console.log(`Test (manual testing): ${categories.test.length}`);
  console.log(`Genuine (not in seed or test): ${categories.genuine.length}`);
  console.log(`Uncertain: ${categories.uncertain.length}`);
  
  // 6. Check for orders linked to products
  console.log('\n=== CHECKING ORDER RELATIONS ===');
  try {
    const orderItems = await prisma.orderItem.findMany({
      include: { product: true }
    });
    if (orderItems.length > 0) {
      console.log(`Found ${orderItems.length} order items linked to products:`);
      const productIdsWithOrders = [...new Set(orderItems.map(oi => oi.productId))];
      for (const pid of productIdsWithOrders) {
        const product = await prisma.product.findUnique({ where: { id: pid } });
        console.log(`  Product ID ${pid}: ${product.name} (${orderItems.filter(oi => oi.productId === pid).length} order items)`);
      }
    } else {
      console.log('No order items found - safe to delete products');
    }
  } catch (e) {
    console.log('OrderItem model may not exist or error:', e.message);
  }
  
  // 7. Check for cart items
  try {
    const cartItems = await prisma.cartItem.findMany({
      include: { product: true }
    });
    if (cartItems.length > 0) {
      console.log(`Found ${cartItems.length} cart items linked to products`);
    } else {
      console.log('No cart items found');
    }
  } catch (e) {
    console.log('CartItem model may not exist or error:', e.message);
  }
  
  await prisma.$disconnect();
}

audit().catch(console.error);
