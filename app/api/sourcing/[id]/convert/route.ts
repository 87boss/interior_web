import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function POST(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        // 1. Fetch Sourcing Item
        const sourcingItem = await prisma.sourcingItem.findUnique({
            where: { id },
        });

        console.log('[Conversion Debug] Found Sourcing Item:', JSON.stringify(sourcingItem, null, 2));

        if (!sourcingItem) {
            return NextResponse.json({ error: 'Item not found' }, { status: 404 });
        }

        if (sourcingItem.status === 'CONVERTED') {
            return NextResponse.json({ error: 'Item already converted' }, { status: 400 });
        }

        // 2. Create Product
        const newProduct = await prisma.product.create({
            data: {
                name: sourcingItem.name,
                description: sourcingItem.description,
                price: sourcingItem.price, // Selling price
                stock: sourcingItem.quantity, // Use ordered quantity as initial stock
                category: sourcingItem.category,
                imageUrl: sourcingItem.imageUrl,
                images: sourcingItem.images,
                vendorUrl: sourcingItem.vendorUrl,
                vendorName: sourcingItem.vendorName,
                costPrice: sourcingItem.costPrice,
                storePrice: sourcingItem.storePrice,
                competitorPrice: sourcingItem.competitorPrice,
                barcode: sourcingItem.barcode,
                productOptions: sourcingItem.productOptions,
            },
        });

        console.log('[Conversion Debug] Created Product:', JSON.stringify(newProduct, null, 2));

        // 3. Update Sourcing Item Status
        await prisma.sourcingItem.update({
            where: { id },
            data: { status: 'CONVERTED' }
        });

        return NextResponse.json(newProduct);

    } catch (error: any) {
        console.error('Conversion Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
