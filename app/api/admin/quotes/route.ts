import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const quotes = await prisma.quote.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(quotes);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch quotes' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    // Simple ID generation for demo
    const dateStr = new Date().toISOString().slice(0,10).replace(/-/g, '');
    const count = await prisma.quote.count();
    const quoteNumber = `Q-${dateStr}-${String(count + 1).padStart(3, '0')}`;
    
    const quote = await prisma.quote.create({
      data: {
        ...body,
        quoteNumber,
      },
    });
    return NextResponse.json(quote);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create quote' }, { status: 500 });
  }
}
