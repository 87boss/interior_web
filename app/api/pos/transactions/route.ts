import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const date = searchParams.get('date') || new Date().toISOString().split('T')[0];

        // Get start and end of the day
        const startOfDay = new Date(date);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(date);
        endOfDay.setHours(23, 59, 59, 999);

        const transactions = await prisma.order.findMany({
            where: {
                channel: 'POS',
                createdAt: {
                    gte: startOfDay,
                    lte: endOfDay,
                },
            },
            include: {
                items: {
                    include: {
                        product: {
                            select: {
                                name: true,
                            },
                        },
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        // Calculate summary
        const summary = {
            totalTransactions: transactions.length,
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            totalAmount: transactions.reduce((sum: number, t: any) => sum + t.totalAmount, 0),
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            byPaymentMethod: transactions.reduce((acc: Record<string, number>, t: any) => {
                const method = t.paymentMethod || 'UNKNOWN';
                acc[method] = (acc[method] || 0) + t.totalAmount;
                return acc;
            }, {} as Record<string, number>),
        };

        return NextResponse.json({
            transactions,
            summary,
        });
    } catch (error) {
        console.error('Get transactions error:', error);
        return NextResponse.json({ error: '查詢失敗' }, { status: 500 });
    }
}
