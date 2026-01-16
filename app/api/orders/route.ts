import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';


export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, totalAmount, items } = body;

    // Log the payload for debugging
    console.log('Order Payload:', JSON.stringify(body, null, 2));

    const order = await prisma.$transaction(async (tx: any) => {
      // 1. Create Order
      const newOrder = await tx.order.create({
        data: {
          userId,
          totalAmount,
          status: 'PENDING',
          items: {
            create: items.map((item: any) => ({
              productId: item.productId,
              quantity: item.quantity,
              price: item.price,
              variation: item.variation
            }))
          }
        }
      });

      // 2. Deduct Stock
      for (const item of items) {
        const product = await tx.product.findUnique({
          where: { id: item.productId }
        });

        if (!product) throw new Error(`Product ${item.productId} not found`);

        let newProductOptions = product.productOptions;

        // Deduct variation stock if applicable
        if (item.variation && product.productOptions) {
          try {
            const optionsData = JSON.parse(product.productOptions);
            if (optionsData && optionsData.options) {
              const updatedOptions = optionsData.options.map((opt: any) => {
                if (opt.name === item.variation) {
                  const currentStock = parseInt(opt.stock || '0');
                  if (currentStock < item.quantity) {
                    throw new Error(`Variation ${item.variation} out of stock. Available: ${currentStock}`);
                  }
                  return { ...opt, stock: Math.max(0, currentStock - item.quantity).toString() };
                }
                return opt;
              });
              optionsData.options = updatedOptions;
              newProductOptions = JSON.stringify(optionsData);
            }
          } catch (e: any) {
            if (e.message.includes('out of stock')) throw e;
            console.error('Error parsing options for stock deduction', e);
          }
        }

        // Deduct main stock
        // Optional: Check if main stock is sufficient
        if (product.stock < item.quantity) {
          throw new Error(`Product ${product.name} is out of stock`);
        }

        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: { decrement: item.quantity },
            productOptions: newProductOptions
          }
        });
      }

      return newOrder;
    });

    return NextResponse.json(order);
  } catch (error: any) {
    console.error('Create order error:', error);
    return NextResponse.json({ error: error.message || 'Failed to create order' }, { status: 500 });
  }
}

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const statusParam = searchParams.get('status');

    const skip = (page - 1) * limit;

    const whereClause: any = {};
    if (statusParam) {
      const statuses = statusParam.split(',');
      if (statuses.length > 0) {
        whereClause.status = { in: statuses };
      }
    }

    const [orders, total] = await prisma.$transaction([
      prisma.order.findMany({
        where: whereClause,
        skip,
        take: limit,
        include: {
          user: {
            select: { name: true, email: true }
          },
          items: {
            include: {
              product: {
                select: { name: true, imageUrl: true }
              }
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.order.count({ where: whereClause })
    ]);

    return NextResponse.json({
      data: orders,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      }
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
  }
}
