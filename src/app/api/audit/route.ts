import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  const limit = Math.min(200, Math.max(1, Number(new URL(request.url).searchParams.get('limit') ?? 100)));
  return NextResponse.json(await prisma.auditLog.findMany({ take: limit, include: { actor: { select: { username: true, email: true } } }, orderBy: { createdAt: 'desc' } }));
}
