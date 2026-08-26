import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  return NextResponse.json(await prisma.reviewTemplate.findMany({ include: { criteria: { orderBy: { sortOrder: 'asc' } } }, orderBy: { name: 'asc' } }));
}
