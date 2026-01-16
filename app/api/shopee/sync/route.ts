
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma'; // Default import

export async function POST(req: Request) {
    try {
        const { productId } = await req.json();

        if (!productId) {
            return NextResponse.json({ error: 'Product ID is required' }, { status: 400 });
        }

        const product = await prisma.product.findUnique({
            where: { id: productId },
        });

        if (!product) {
            return NextResponse.json({ error: 'Product not found' }, { status: 404 });
        }

        // Parse images
        let images: string[] = [];
        try {
            images = JSON.parse(product.images || '[]');
        } catch (e) {
            images = [];
        }

        // Create Shopee Product
        const shopeeProduct = await prisma.shopeeProduct.create({
            data: {
                productId: product.id,
                ps_product_name: product.name,
                ps_product_description: product.description,
                ps_category: product.category, // May need mapping manually later
                ps_price: product.price,
                ps_stock: product.stock,

                // Images
                ps_item_cover_image: product.imageUrl,
                ps_item_image_1: images[0] || null,
                ps_item_image_2: images[1] || null,
                ps_item_image_3: images[2] || null,
                ps_item_image_4: images[3] || null,
                ps_item_image_5: images[4] || null,
                ps_item_image_6: images[5] || null,
                ps_item_image_7: images[6] || null,
                ps_item_image_8: images[7] || null,

                // Defaults
                ps_weight: 0.5, // Default weight

                // Logistics Defaults (Per User Request)
                channel_id_30001: '開啟', // Black Cat
                channel_id_30005: '開啟', // 7-11
                channel_id_30006: '開啟', // FamilyMart
                channel_id_30015: '開啟', // Shopee Xpress

                status: 'DRAFT',
            },
        });

        return NextResponse.json({ success: true, data: shopeeProduct });
    } catch (error) {
        console.error('Error syncing to Shopee:', error);
        return NextResponse.json({
            error: `Failed to sync product: ${error instanceof Error ? error.message : String(error)}`
        }, { status: 500 });
    }
}
