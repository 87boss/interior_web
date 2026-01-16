import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { items, paymentMethod, totalAmount, storeId, cashierId } = body;

        if (!items || items.length === 0) {
            return NextResponse.json({ error: '購物車是空的' }, { status: 400 });
        }

        // Create order with POS channel
        const order = await prisma.order.create({
            data: {
                userId: 'pos-guest', // POS transactions use a guest user
                status: 'PAID',
                totalAmount,
                channel: 'POS',
                storeId: storeId || null,
                cashierId: cashierId || null,
                paymentMethod,
                paymentDate: new Date(),
                items: {
                    create: items.map((item: { productId: string; quantity: number; price: number }) => ({
                        productId: item.productId,
                        quantity: item.quantity,
                        price: item.price,
                    })),
                },
            },
            include: {
                items: {
                    include: {
                        product: true,
                    },
                },
            },
        });

        // Deduct stock for each item
        for (const item of items) {
            await prisma.product.update({
                where: { id: item.productId },
                data: {
                    stock: {
                        decrement: item.quantity,
                    },
                },
            });
        }

        return NextResponse.json({
            success: true,
            order: {
                id: order.id,
                totalAmount: order.totalAmount,
                paymentMethod: order.paymentMethod,
                createdAt: order.createdAt,
                items: order.items,
            },
        });
    } catch (error) {
        console.error('POS checkout error:', error);
        return NextResponse.json({ error: '結帳失敗' }, { status: 500 });
    }
}
