import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const search = searchParams.get('search') || '';

        // Base filter: non-deleted items
        // If search is present, add search conditions
        const whereClause: any = { isDeleted: false };
        if (search) {
            whereClause.OR = [
                { name: { contains: search } }, // Implicit case-insensitive
                { description: { contains: search } },
                { barcode: { contains: search } }
            ];
        }

        // We run multiple count queries in parallel transaction for efficiency and consistency
        // 1. Total (All non-deleted)
        // 2. Live (Stock > 0)
        // 3. Delisted (Stock <= 0)

        const [total, live, delisted] = await prisma.$transaction([
            prisma.product.count({ where: whereClause }),
            prisma.product.count({
                where: {
                    ...whereClause,
                    stock: { gt: 0 }
                }
            }),
            prisma.product.count({
                where: {
                    ...whereClause,
                    stock: { lte: 0 }
                }
            })
        ]);

        return NextResponse.json({
            all: total,
            live: live,
            delisted: delisted
        });

    } catch (error) {
        console.error('Error fetching product stats:', error);
        return NextResponse.json({ error: 'Error fetching stats' }, { status: 500 });
    }
}
