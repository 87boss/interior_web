import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const search = searchParams.get('search') || '';

        // Build where clause for search
        const where: any = {};

        if (search) {
            where.OR = [
                { name: { contains: search } }, // Case-insensitive depends on DB collation or Prisma config
                { description: { contains: search } },
                { vendorName: { contains: search } }
            ];
        }

        // 1. Get counts grouped by status
        // We use groupBy to get counts for each status efficiently
        const groupedCounts = await prisma.sourcingItem.groupBy({
            by: ['status'],
            _count: {
                status: true
            },
            where
        });

        // 2. Get count for 'All' tab (items NOT in other workflow stages)
        const excludedStatuses = ['PROCESSING', 'PENDING_ORDER', 'ORDERED', 'PENDING_LISTING', 'CONVERTED'];
        const allTabConditions: any[] = [{
            NOT: { status: { in: excludedStatuses } }
        }];
        if (search) {
            allTabConditions.push(where);
        }
        const allTabWhere = allTabConditions.length > 1 ? { AND: allTabConditions } : allTabConditions[0];
        const totalCount = await prisma.sourcingItem.count({ where: allTabWhere });

        // Transform to a map for easier frontend consumption
        // e.g. { PENDING: 5, PROCESSING: 2, total: 7 }
        const stats: Record<string, number> = {
            total: totalCount
        };

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        groupedCounts.forEach((group: any) => {
            if (group.status) {
                stats[group.status] = group._count.status;
            }
        });

        return NextResponse.json(stats);
    } catch (error) {
        console.error('Error fetching sourcing stats:', error);
        return NextResponse.json({ error: 'Error fetching stats' }, { status: 500 });
    }
}
