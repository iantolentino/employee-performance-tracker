import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';
import { audit } from '@/lib/audit';

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  const cycles = await prisma.reviewCycle.findMany({ where: { deletedAt: null }, include: { template: { include: { criteria: { orderBy: { sortOrder: 'asc' } } } } }, orderBy: { startDate: 'desc' } });
  return NextResponse.json(cycles);
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  try {
    const body = await request.json();
    const name = String(body.name ?? '').trim();
    const startDate = new Date(String(body.startDate ?? ''));
    const endDate = new Date(String(body.endDate ?? ''));
    const dueDate = new Date(String(body.dueDate ?? ''));
    if (!name || [startDate, endDate, dueDate].some((date) => Number.isNaN(date.getTime())) || startDate >= endDate || dueDate < startDate) throw new Error('Provide a name and valid dates in chronological order.');
    const cycle = await prisma.reviewCycle.create({ data: { name, type: String(body.type ?? 'QUARTERLY'), startDate, endDate, dueDate, templateId: body.templateId ? String(body.templateId) : null }, include: { template: { include: { criteria: true } } } });
    await audit(user.id, 'CREATE', 'REVIEW_CYCLE', cycle.id, undefined, cycle);
    return NextResponse.json(cycle, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unable to create review cycle.' }, { status: 400 });
  }
}
