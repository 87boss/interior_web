import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  const banners = await prisma.banner.findMany({
    orderBy: { order: 'asc' }
  });
  return NextResponse.json(banners, {
    headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' }
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id, ...data } = body;

    const banner = await prisma.banner.create({
      data
    });
    return NextResponse.json(banner);
  } catch (e) {
    console.error('Create banner error:', e);
    return NextResponse.json({ error: 'Failed to create banner' }, { status: 500 });
  }
}
