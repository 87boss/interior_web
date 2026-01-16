import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            product: {
              select: { name: true, imageUrl: true }
            }
          }
        },
        user: {
          select: { name: true, email: true }
        }
      }
    });

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    // Authorization: User must own the order OR be ADMIN
    if (order.userId !== session.user.id && session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    return NextResponse.json(order);
  } catch (error) {
    console.error('Fetch order error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    // Only Admin can update status usually, or maybe user can cancel if pending?
    // For now, let's assume this is mostly Admin API or strictly controlled.
    // But since it's /admin/orders calling it, usually Admin.
    // If we want to allow user to cancel, we should check role.
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const { status } = body;

    // 1. Fetch current order to check status and get items
    const currentOrder = await prisma.order.findUnique({
      where: { id },
      include: { items: true }
    });

    if (!currentOrder) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    // 2. If Cancelling, Restore Stock
    if (status === 'CANCELLED' && currentOrder.status !== 'CANCELLED') {
      console.log(`[Order ${id}] Cancelling... Restoring stock for ${currentOrder.items.length} items`);

      for (const item of currentOrder.items) {
        try {
          const product = await prisma.product.findUnique({ where: { id: item.productId } });
          if (!product) continue;

          let newStock = product.stock + item.quantity;
          let newOptions = product.productOptions;

          // If item has a variation, update variation stock
          if (item.variation && product.productOptions) {
            try {
              const optionsData = JSON.parse(product.productOptions);
              if (optionsData.options && Array.isArray(optionsData.options)) {

                const optIndex = optionsData.options.findIndex((o: any) => o.name === item.variation);
                if (optIndex !== -1) {
                  const currentOptStock = Number(optionsData.options[optIndex].stock || 0);
                  optionsData.options[optIndex].stock = currentOptStock + item.quantity;

                  // Recalculate total stock from options
                  newStock = optionsData.options.reduce((sum: number, o: any) => sum + Number(o.stock || 0), 0);

                  newOptions = JSON.stringify(optionsData);
                  console.log(`[Item ${item.id}] Restored variation "${item.variation}" stock: ${currentOptStock} -> ${optionsData.options[optIndex].stock}`);
                }
              }
            } catch (e) {
              console.error(`[Item ${item.id}] Failed to parse productOptions`, e);
            }
          } else {
            console.log(`[Item ${item.id}] Restored status stock: ${product.stock} -> ${newStock}`);
          }

          await prisma.product.update({
            where: { id: item.productId },
            data: {
              stock: newStock,
              productOptions: newOptions
            }
          });

        } catch (error) {
          console.error(`[Item ${item.id}] Failed to restore stock`, error);
        }
      }
    }

    const order = await prisma.order.update({
      where: { id },
      data: { status },
    });

    return NextResponse.json(order);
  } catch (error) {
    console.error('Update order error:', error);
    return NextResponse.json({ error: 'Failed to update order' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    // Transactional delete to clean up items first
    await prisma.$transaction([
      prisma.orderItem.deleteMany({ where: { orderId: id } }),
      prisma.order.delete({ where: { id } })
    ]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete order error:', error);
    return NextResponse.json({ error: 'Failed to delete order' }, { status: 500 });
  }
}
