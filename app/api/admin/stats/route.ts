import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    // 1. Total Revenue (Sum of COMPLETED or PAID orders)
    const revenueResult = await prisma.order.aggregate({
      _sum: {
        totalAmount: true,
      },
      where: {
        status: { in: ['PAID', 'SHIPPED', 'COMPLETED'] },
      },
    });
    const totalRevenue = revenueResult._sum.totalAmount || 0;

    // 2. Active Orders (PENDING, PAID, SHIPPED)
    const activeOrdersCount = await prisma.order.count({
      where: {
        status: { in: ['PENDING', 'PAID', 'SHIPPED'] },
      },
    });

    // 3. Total Products (Not deleted)
    const totalProductsCount = await prisma.product.count({
      where: {
        isDeleted: false,
      },
    });

    // 4. Total Customers (Role = USER)
    const totalCustomersCount = await prisma.user.count({
      where: {
        role: 'USER',
      },
    });
    
    // 5. Recent Activity (Latest 5 orders)
    const recentOrders = await prisma.order.findMany({
      take: 5,
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        user: {
          select: { name: true, email: true },
        },
      },
    });

    return NextResponse.json({
      totalRevenue,
      activeOrdersCount,
      totalProductsCount,
      totalCustomersCount,
      recentOrders,
    });
  } catch (error) {
    console.error('Error fetching admin stats:', error);
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
  }
}
