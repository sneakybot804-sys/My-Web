import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { createProductSchema, updateProductSchema } from '@/lib/validators/product';
import { slugify, generateUniqueSlug } from '@/lib/utils/slugify';
import { generateVariantSKUs } from '@/lib/utils/sku';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Product ID 44 is protected from deletion per requirements
const PROTECTED_PRODUCT_ID = 44;

async function verifyAdminSession(req: NextRequest) {
  const session = getServerSession(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return null;
}

async function checkDatabaseConfigured() {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json(
      { error: 'Database not configured. Please set DATABASE_URL environment variable.' },
      { status: 503 }
    );
  }
  return null;
}

export async function POST(req: NextRequest) {
  // Verify admin session
  const authError = await verifyAdminSession(req);
  if (authError) return authError;

  // Check if database is configured
  if (!process.env.DATABASE_URL) {
    return NextResponse.json(
      { error: 'Database not configured. Please set DATABASE_URL environment variable.' },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  // Validate input
  const validation = createProductSchema.safeParse(body);
  if (!validation.success) {
    return NextResponse.json(
      { error: 'Validation failed', details: validation.error.flatten() },
      { status: 400 }
    );
  }

  const data = validation.data;

  try {
    // Generate slug and ensure uniqueness
    const baseSlug = slugify(data.name);
    const slug = await generateUniqueSlug(baseSlug, async (s) => {
      const existing = await prisma.product.findUnique({ where: { slug: s } });
      return !!existing;
    });

    // Create product with all relations in a transaction
    const product = await prisma.$transaction(async (tx: any) => {
      // Create product
      const newProduct = await tx.product.create({
        data: {
          name: data.name,
          slug,
          description: data.description,
          category: data.category,
          gender: data.gender,
          price: data.price,
          originalPrice: data.originalPrice,
          discount: data.discount,
          badge: data.badge,
          isActive: data.isActive,
          metaTitle: data.seo?.title,
          metaDescription: data.seo?.description,
        },
      });

      // Create images
      if (data.images.length > 0) {
        await tx.productImage.createMany({
          data: data.images.map((img, index) => ({
            productId: newProduct.id,
            url: img.url,
            alt: img.alt ?? data.name,
            isPrimary: img.isPrimary && index === 0, // Ensure only first primary
            sortOrder: index,
          })),
        });
      }

      // Generate SKUs for variants using the new product's ID
      const skuMap = generateVariantSKUs(data.category,
        data.variants.map(v => v.color),
        data.variants.map(v => v.size),
        newProduct.id
      );

      // Create variants with generated SKUs
      for (const variant of data.variants) {
        const sku = skuMap[variant.color]?.[variant.size] ??
          `VYRO-${data.category.slice(0,3).toUpperCase()}-${variant.color.slice(0,3).toUpperCase()}-${variant.size}-001`;

        await tx.productVariant.create({
          data: {
            productId: newProduct.id,
            size: variant.size,
            color: variant.color,
            sku,
            stock: variant.stock,
            price: variant.price,
            isActive: variant.isActive,
          },
        });
      }

      // Create SEO record
      if (data.seo) {
        await tx.productSEO.create({
          data: {
            productId: newProduct.id,
            title: data.seo.title,
            description: data.seo.description,
            ogTitle: data.seo.ogTitle,
            ogDescription: data.seo.ogDescription,
            ogImage: data.seo.ogImage || null,
            twitterCard: data.seo.twitterCard,
            twitterTitle: data.seo.twitterTitle,
            twitterDescription: data.seo.twitterDescription,
            twitterImage: data.seo.twitterImage || null,
            canonicalUrl: data.seo.canonicalUrl || null,
            noIndex: data.seo.noIndex,
            noFollow: data.seo.noFollow,
          },
        });
      }

      return newProduct;
    });

    // Fetch complete product with relations
    const completeProduct = await prisma.product.findUnique({
      where: { id: product.id },
      include: {
        images: { orderBy: { sortOrder: 'asc' } },
        variants: { orderBy: [{ size: 'asc' }, { color: 'asc' }] },
        seo: true,
      },
    }
  );

    return NextResponse.json(
      {
        success: true,
        product: completeProduct,
        message: data.isActive ? 'Product created and published' : 'Product saved as draft'
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Product creation error:', error);

    // Handle unique constraint errors
    if (error instanceof Error && error.message.includes('Unique constraint')) {
      return NextResponse.json(
        { error: 'A product with this name/slug already exists' },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to create product. Please try again.' },
      { status: 500 }
    );
  }
}

// GET - List products with filters and pagination
export async function GET(req: NextRequest) {
  const authError = await verifyAdminSession(req);
  if (authError) return authError;

  if (!process.env.DATABASE_URL) {
    return NextResponse.json(
      { error: 'Database not configured' },
      { status: 503 }
    );
  }

  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '20');
  const search = searchParams.get('search') || '';
  const status = searchParams.get('status') || 'all'; // all, active, draft, archived
  const category = searchParams.get('category') || 'all';
  const gender = searchParams.get('gender') || 'all';

  const skip = (page - 1) * limit;

  try {
    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { slug: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (status === 'active') where.isActive = true;
    else if (status === 'draft') where.isActive = false;
    else if (status === 'archived') where.isArchived = true;

    if (category !== 'all') where.category = category;
    if (gender !== 'all') where.gender = gender;

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          images: { where: { isPrimary: true }, take: 1 },
          variants: { where: { isActive: true } },
          _count: { select: { variants: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.product.count({ where }),
    ]);

    return NextResponse.json({
      products,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Product list error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    );
  }
}

// PATCH - Update product (including isActive for publish/unpublish)
export async function PATCH(req: NextRequest) {
  const authError = await verifyAdminSession(req);
  if (authError) return authError;

  const dbError = await checkDatabaseConfigured();
  if (dbError) return dbError;

  const { searchParams } = new URL(req.url);
  const idParam = searchParams.get('id');
  if (!idParam) {
    return NextResponse.json({ error: 'Product ID is required' }, { status: 400 });
  }
  const id = parseInt(idParam, 10);
  if (isNaN(id)) {
    return NextResponse.json({ error: 'Invalid product ID' }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  // Validate input
  const validation = updateProductSchema.safeParse(body);
  if (!validation.success) {
    return NextResponse.json(
      { error: 'Validation failed', details: validation.error.flatten() },
      { status: 400 }
    );
  }

  const data = validation.data;

  try {
    // Check if product exists
    const existingProduct = await prisma.product.findUnique({ where: { id } });
    if (!existingProduct) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    // Update product
    const product = await prisma.$transaction(async (tx) => {
      // Update product fields
      const updatedProduct = await tx.product.update({
        where: { id },
        data: {
          ...(data.name && { name: data.name }),
          ...(data.description !== undefined && { description: data.description }),
          ...(data.category && { category: data.category }),
          ...(data.gender && { gender: data.gender }),
          ...(data.price !== undefined && { price: data.price }),
          ...(data.originalPrice !== undefined && { originalPrice: data.originalPrice }),
          ...(data.discount !== undefined && { discount: data.discount }),
          ...(data.badge !== undefined && { badge: data.badge }),
          ...(data.isActive !== undefined && { isActive: data.isActive }),
          ...(data.isArchived !== undefined && { isArchived: data.isArchived }),
          ...(data.metaTitle !== undefined && { metaTitle: data.metaTitle }),
          ...(data.metaDescription !== undefined && { metaDescription: data.metaDescription }),
        },
      });

      // Update images if provided
      if (data.images && data.images.length > 0) {
        // Delete existing images and recreate
        await tx.productImage.deleteMany({ where: { productId: id } });
        await tx.productImage.createMany({
          data: data.images.map((img: { url: string; alt?: string; isPrimary?: boolean }, index: number) => ({
            productId: id,
            url: img.url,
            alt: img.alt ?? data.name ?? existingProduct.name,
            isPrimary: img.isPrimary && index === 0,
            sortOrder: index,
          })),
        });
      }

      // Update variants if provided
      if (data.variants && data.variants.length > 0) {
        // For simplicity, delete and recreate variants
        await tx.productVariant.deleteMany({ where: { productId: id } });

        const skuMap = generateVariantSKUs(data.category ?? existingProduct.category,
          data.variants.map((v: { color: string }) => v.color),
          data.variants.map((v: { size: string }) => v.size),
          id
        );

        for (const variant of data.variants) {
          const sku = skuMap[variant.color]?.[variant.size] ??
            `VYRO-${(data.category ?? existingProduct.category).slice(0,3).toUpperCase()}-${variant.color.slice(0,3).toUpperCase()}-${variant.size}-001`;

          await tx.productVariant.create({
            data: {
              productId: id,
              size: variant.size,
              color: variant.color,
              sku,
              stock: variant.stock,
              price: variant.price,
              isActive: variant.isActive,
            },
          });
        }
      }

      // Update SEO if provided
      if (data.seo) {
        await tx.productSEO.upsert({
          where: { productId: id },
          update: {
            title: data.seo.title,
            description: data.seo.description,
            ogTitle: data.seo.ogTitle,
            ogDescription: data.seo.ogDescription,
            ogImage: data.seo.ogImage ?? null,
            twitterCard: data.seo.twitterCard,
            twitterTitle: data.seo.twitterTitle,
            twitterDescription: data.seo.twitterDescription,
            twitterImage: data.seo.twitterImage ?? null,
            canonicalUrl: data.seo.canonicalUrl ?? null,
            noIndex: data.seo.noIndex,
            noFollow: data.seo.noFollow,
          },
          create: {
            productId: id,
            title: data.seo.title,
            description: data.seo.description,
            ogTitle: data.seo.ogTitle,
            ogDescription: data.seo.ogDescription,
            ogImage: data.seo.ogImage ?? null,
            twitterCard: data.seo.twitterCard,
            twitterTitle: data.seo.twitterTitle,
            twitterDescription: data.seo.twitterDescription,
            twitterImage: data.seo.twitterImage ?? null,
            canonicalUrl: data.seo.canonicalUrl ?? null,
            noIndex: data.seo.noIndex,
            noFollow: data.seo.noFollow,
          },
        });
      }

      return updatedProduct;
    });

    // Fetch complete product with relations
    const completeProduct = await prisma.product.findUnique({
      where: { id },
      include: {
        images: { orderBy: { sortOrder: 'asc' } },
        variants: { orderBy: [{ size: 'asc' }, { color: 'asc' }] },
        seo: true,
      },
    }
  );

    return NextResponse.json({
      success: true,
      product: completeProduct,
      message: data.isActive === true ? 'Product published' : data.isActive === false ? 'Product set to draft' : 'Product updated',
    });
  } catch (error) {
    console.error('Product update error:', error);

    if (error instanceof Error && error.message.includes('Unique constraint')) {
      return NextResponse.json(
        { error: 'A product with this name/slug already exists' },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to update product. Please try again.' },
      { status: 500 }
    );
  }
}

// DELETE - Delete product(s)
export async function DELETE(req: NextRequest) {
  const authError = await verifyAdminSession(req);
  if (authError) return authError;

  const dbError = await checkDatabaseConfigured();
  if (dbError) return dbError;

  const { searchParams } = new URL(req.url);
  const idsParam = searchParams.get('ids');
  const idParam = searchParams.get('id');

  let ids: number[] = [];

  if (idsParam) {
    // Bulk delete: comma-separated IDs
    ids = idsParam.split(',').map(s => parseInt(s.trim(), 10)).filter(n => !isNaN(n));
  } else if (idParam) {
    // Single delete: single ID
    const id = parseInt(idParam, 10);
    if (!isNaN(id)) ids = [id];
  }

  if (ids.length === 0) {
    return NextResponse.json({ error: 'At least one valid product ID is required' }, { status: 400 });
  }

  // Protect product ID 44
  if (ids.includes(PROTECTED_PRODUCT_ID)) {
    return NextResponse.json(
      { error: `Product ID ${PROTECTED_PRODUCT_ID} is protected and cannot be deleted` },
      { status: 403 }
    );
  }

  // Prevent deleting all products
  const totalProducts = await prisma.product.count();
  if (ids.length >= totalProducts) {
    return NextResponse.json(
      { error: 'Cannot delete all products. At least one product must remain.' },
      { status: 403 }
    );
  }

  try {
    // Verify all products exist before deletion
    const existingProducts = await prisma.product.findMany({
      where: { id: { in: ids } },
      select: { id: true },
    });

    const existingIds = existingProducts.map(p => p.id);
    const notFoundIds = ids.filter(id => !existingIds.includes(id));

    if (notFoundIds.length > 0) {
      return NextResponse.json(
        { error: `Products not found: ${notFoundIds.join(', ')}` },
        { status: 404 }
      );
    }

    // Check relational dependencies - count related records
    const [variantCount, imageCount, seoCount] = await Promise.all([
      prisma.productVariant.count({ where: { productId: { in: ids } } }),
      prisma.productImage.count({ where: { productId: { in: ids } } }),
      prisma.productSEO.count({ where: { productId: { in: ids } } }),
    ]);

    // Delete products (cascades to images, variants, seo due to onDelete: Cascade)
    const deleted = await prisma.product.deleteMany({
      where: { id: { in: ids } },
    });

    return NextResponse.json({
      success: true,
      deletedCount: deleted.count,
      message: `Successfully deleted ${deleted.count} product(s)`,
      cleanup: {
        variantsRemoved: variantCount,
        imagesRemoved: imageCount,
        seoRecordsRemoved: seoCount,
      },
    });
  } catch (error) {
    console.error('Product deletion error:', error);
    return NextResponse.json(
      { error: 'Failed to delete product(s). Please try again.' },
      { status: 500 }
    );
  }
}