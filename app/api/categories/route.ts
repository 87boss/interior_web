import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';



export async function GET() {
  const categories = await prisma.category.findMany({
    orderBy: { order: 'asc' }
  });
  return NextResponse.json(categories, {
    headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' }
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id, ...data } = body;

    const category = await prisma.category.create({
      data
    });
    return NextResponse.json(category);
  } catch (e: any) {
    console.error('Create category error:', e);
    return NextResponse.json({ error: e.message || 'Failed to create category' }, { status: 500 });
  }
}
