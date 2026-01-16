import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const consultations = await prisma.consultation.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(consultations);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch consultations' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const consultation = await prisma.consultation.create({
      data: body,
    });
    return NextResponse.json(consultation);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create consultation' }, { status: 500 });
  }
}
