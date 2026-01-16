import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20'); // Default 20
    const search = searchParams.get('search') || '';

    // Pagination logic
    const skip = (page - 1) * limit;

    // Filter logic
    const whereClause: any = { isDeleted: false };
    if (search) {
      whereClause.OR = [
        { name: { contains: search } }, // Case-insensitive in some DBs, Prisma defaults usually OK
        { description: { contains: search } },
        { barcode: { contains: search } }
      ];
    }

    // Category filter (server-side)
    const category = searchParams.get('category');
    if (category && category !== 'all') {
      whereClause.category = category;
    }


    // existing min_stock logic
    const minStock = searchParams.get('min_stock');
    if (minStock) {
      whereClause.stock = { gte: parseInt(minStock) };
    }

    // New status filter
    const status = searchParams.get('status');
    if (status === 'live') {
      whereClause.stock = { gt: 0 };
    } else if (status === 'delisted') {
      whereClause.stock = { lte: 0 };
    }

    const [products, total] = await prisma.$transaction([
      prisma.product.findMany({
        where: whereClause,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.product.count({ where: whereClause }),
    ]);

    return NextResponse.json({
      data: products,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      }
    });
  } catch (error) {
    return NextResponse.json({ error: 'Error fetching products' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      name, description, price, stock, category, imageUrl,
      vendorUrl, costPrice, storePrice, competitorPrice, barcode
    } = body;

    const product = await prisma.product.create({
      data: {
        name,
        description,
        price: Number(price),
        stock: (() => {
          // 1. Sync stock with variations if present
          if (body.productOptions) {
            try {
              const optionsData = JSON.parse(body.productOptions);
              if (optionsData?.options && Array.isArray(optionsData.options) && optionsData.options.length > 0) {
                return optionsData.options.reduce((sum: number, opt: any) => sum + (Number(opt.stock) || 0), 0);
              }
            } catch (e) {
              console.error('Error parsing productOptions for stock sync:', e);
            }
          }
          // 2. If no variations (or valid options), use provided stock or DEFAULT TO 1 (User Request #2)
          // If stock is explicitly provided (including 0), use it. If undefined/null, default to 1.
          return (stock !== undefined && stock !== null && stock !== '') ? Number(stock) : 1;
        })(),
        category,
        imageUrl,
        images: body.images || "[]",
        vendorUrl,
        costPrice: costPrice ? Number(costPrice) : null,
        storePrice: storePrice ? Number(storePrice) : null,
        competitorPrice: competitorPrice ? Number(competitorPrice) : null,
        barcode,
        productOptions: body.productOptions
      },
    });

    return NextResponse.json(product);
  } catch (error: any) {
    console.error('Error creating product:', error);
    return NextResponse.json({ error: error.message || 'Error creating product' }, { status: 500 });
  }
}
