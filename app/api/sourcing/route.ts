import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '12'); // Unified limit 12
        const search = searchParams.get('search') || '';
        const status = searchParams.get('status') || ''; // Add status filter support

        const skip = (page - 1) * limit;

        // Build conditions array for AND
        const conditions: any[] = [];

        if (search) {
            conditions.push({
                OR: [
                    { name: { contains: search } },
                    { description: { contains: search } },
                    { vendorName: { contains: search } }
                ]
            });
        }

        if (status && status !== 'all') {
            // Handle specific status tabs
            conditions.push({ status: status.toUpperCase() });
        } else if (status === 'all') {
            // "全部" tab shows items NOT in other workflow stages
            // Exclude: PROCESSING, PENDING_ORDER, ORDERED, PENDING_LISTING, CONVERTED
            conditions.push({
                NOT: {
                    status: {
                        in: ['PROCESSING', 'PENDING_ORDER', 'ORDERED', 'PENDING_LISTING', 'CONVERTED']
                    }
                }
            });
        }

        const where = conditions.length > 0 ? { AND: conditions } : {};

        const [items, total] = await prisma.$transaction([
            prisma.sourcingItem.findMany({
                where,
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            prisma.sourcingItem.count({ where }),
        ]);

        return NextResponse.json({
            data: items,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error('Error fetching items:', error);
        return NextResponse.json({ error: 'Error fetching items' }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const {
            name, description, price,
            quantity, vendorName, vendorUrl, note,
            imageUrl, images, category,
            costPrice, storePrice, competitorPrice, barcode,
            productOptions
        } = body;

        const newItem = await prisma.sourcingItem.create({
            data: {
                name,
                description,
                price: Number(price),
                quantity: (() => {
                    // 1. Sync quantity (stock) with variations if present
                    if (body.productOptions) {
                        try {
                            const optionsData = JSON.parse(body.productOptions);
                            if (optionsData?.options && Array.isArray(optionsData.options) && optionsData.options.length > 0) {
                                return optionsData.options.reduce((sum: number, opt: any) => sum + (Number(opt.stock) || 0), 0);
                            }
                        } catch (e) {
                            console.error('Error parsing productOptions for sourcing quantity sync:', e);
                        }
                    }
                    // 2. If no variations, use provided quantity or DEFAULT TO 1
                    return (quantity !== undefined && quantity !== null && quantity !== '') ? Number(quantity) : 1;
                })(),
                vendorName,
                vendorUrl,
                note,
                imageUrl,
                images,
                category,
                costPrice: costPrice ? Number(costPrice) : null,
                storePrice: storePrice ? Number(storePrice) : null,
                competitorPrice: competitorPrice ? Number(competitorPrice) : null,
                barcode,
                status: 'PENDING',
                productOptions
            },
        });

        return NextResponse.json(newItem);
    } catch (error: any) {
        console.error('Error creating sourcing item:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
