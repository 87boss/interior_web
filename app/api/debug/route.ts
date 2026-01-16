import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET() {
  try {
    // Try to connect and query
    const userCount = await prisma.user.count();
    return NextResponse.json({ status: 'ok', userCount });
  } catch (error: any) {
    return NextResponse.json({ 
      status: 'error', 
      message: error.message, 
      stack: error.stack,
      env: {
        DATABASE_URL: process.env.DATABASE_URL ? 'Set' : 'Not Set',
        DIRECT_URL: process.env.DIRECT_URL ? 'Set' : 'Not Set',
      }
    }, { status: 500 });
  }
}
