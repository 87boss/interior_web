import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id: _, ...data } = body;

    const banner = await prisma.banner.update({
      where: { id },
      data
    });
    return NextResponse.json(banner);
  } catch (e) {
    console.error('Update banner error:', e);
    return NextResponse.json({ error: 'Failed to update banner' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await prisma.banner.delete({
      where: { id }
    });
    return NextResponse.json({ success: true });
  } catch (e) {
    console.error('Delete banner error:', e);
    return NextResponse.json({ error: 'Failed to delete banner' }, { status: 500 });
  }
}
