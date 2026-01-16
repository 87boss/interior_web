import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const product = await prisma.product.findUnique({
      where: { id },
    });
    if (!product || product.isDeleted) return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    return NextResponse.json(product);
  } catch (e) {
    return NextResponse.json({ error: 'Failed to fetch product' }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const product = await prisma.product.update({
      where: { id },
      data: {
        name: body.name,
        description: body.description,
        price: Number(body.price),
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
          // 2. If no variations, use provided stock or DEFAULT TO 1
          return (body.stock !== undefined && body.stock !== null && body.stock !== '') ? Number(body.stock) : 1;
        })(),
        category: body.category,
        imageUrl: body.imageUrl,
        images: body.images || "[]",
        vendorUrl: body.vendorUrl,
        vendorName: body.vendorName,
        costPrice: body.costPrice ? Number(body.costPrice) : null,
        storePrice: body.storePrice ? Number(body.storePrice) : null,
        competitorPrice: body.competitorPrice ? Number(body.competitorPrice) : null,
        barcode: body.barcode,
        productOptions: body.productOptions
      },
    });
    return NextResponse.json(product);
  } catch (e: any) {
    console.error('Update Product Error:', e);
    return NextResponse.json({ error: e.message || 'Failed to update product' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await prisma.product.update({
      where: { id },
      data: { isDeleted: true }
    });
    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: 'Failed to delete product' }, { status: 500 });
  }
}
