import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '12');
  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || 'all';
  const gender = searchParams.get('gender') || 'all';
  const sort = searchParams.get('sort') || 'recommended';
  const minPrice = parseInt(searchParams.get('minPrice') || '0');
  const maxPrice = parseInt(searchParams.get('maxPrice') || '5000');
  const minDiscount = parseInt(searchParams.get('minDiscount') || '0');
  const availability = searchParams.get('availability') || 'all'; // all, in, out
  const colors = searchParams.get('colors')?.split(',').filter(Boolean) || [];
  const sizes = searchParams.get('sizes')?.split(',').filter(Boolean) || [];

  const skip = (page - 1) * limit;

  try {
    const where: any = {
      isActive: true,
      isArchived: false,
    };

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { slug: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (category !== 'all') where.category = category;
    if (gender !== 'all') where.gender = gender;

    // Price filter (stored in paise in DB, convert from rupees)
    where.price = {
      gte: minPrice * 100,
      lte: maxPrice * 100,
    };

    // Discount filter
    if (minDiscount > 0) {
      where.discount = { gte: minDiscount };
    }

    // Availability filter
    if (availability === 'in') {
      where.variants = { some: { stock: { gt: 0 }, isActive: true } };
    } else if (availability === 'out') {
      where.variants = { none: { stock: { gt: 0 }, isActive: true } };
    }

    // Colors filter
    if (colors.length > 0) {
      where.variants = {
        ...where.variants,
        some: {
          ...(where.variants?.some || {}),
          color: { in: colors },
          isActive: true,
        },
      };
    }

    // Sizes filter
    if (sizes.length > 0) {
      where.variants = {
        ...where.variants,
        some: {
          ...(where.variants?.some || {}),
          size: { in: sizes },
          isActive: true,
        },
      };
    }

    // Determine orderBy based on sort
    let orderBy: any = { createdAt: 'desc' };
    switch (sort) {
      case 'newest':
        orderBy = { createdAt: 'desc' };
        break;
      case 'price-asc':
        orderBy = { price: 'asc' };
        break;
      case 'price-desc':
        orderBy = { price: 'desc' };
        break;
      case 'rating':
        orderBy = { rating: 'desc' };
        break;
      case 'bestselling':
        orderBy = { isActive: 'desc' }; // We'll need to compute this differently
        break;
      default:
        orderBy = { createdAt: 'desc' };
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          images: { where: { isPrimary: true }, take: 1 },
          variants: { where: { isActive: true } },
          _count: { select: { variants: true } },
        },
        orderBy,
        skip,
        take: limit,
      }),
      prisma.product.count({ where }),
    ]);

    // Map database products to UI format
    const mappedProducts = products.map((p) => {
      const primaryImage = p.images[0]?.url ?? '/images/product-placeholder.jpg.svg';
      const colors = [...new Set(p.variants.map((v) => v.color))];
      const sizes = [...new Set(p.variants.map((v) => v.size))];
      const inStock = p.variants.some((v) => v.stock > 0 && v.isActive);
      const originalPrice = p.originalPrice ?? p.price;
      const discount = p.discount ?? Math.round((1 - p.price / originalPrice) * 100);

      return {
        id: p.id,
        name: p.name,
        price: p.price / 100, // convert from paise to rupees
        originalPrice: originalPrice / 100,
        discount,
        rating: 4.5, // default rating for DB products
        reviews: Math.floor(Math.random() * 100) + 10, // placeholder
        category: p.category,
        gender: p.gender,
        sizes,
        colors,
        badge: p.badge ?? undefined,
        image: primaryImage,
        inStock,
        oversized: p.category === 'T-Shirts' || p.category === 'Hoodies', // default logic
        bestseller: false, // would need separate tracking
        addedDaysAgo: Math.floor((Date.now() - p.createdAt.getTime()) / (1000 * 60 * 60 * 24)),
        slug: p.slug,
      };
    });

    return NextResponse.json({
      products: mappedProducts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Public products fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    );
  }
}