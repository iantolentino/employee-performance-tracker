import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';
import { audit } from '@/lib/audit';

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  const departments = await prisma.department.findMany({ where: { deletedAt: null }, include: { parent: true }, orderBy: { name: 'asc' } });
  return NextResponse.json(departments);
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  try {
    const body = await request.json();
    const name = String(body.name ?? '').trim();
    if (!name) throw new Error('Department name is required.');
    const department = await prisma.department.create({ data: { name, description: body.description ? String(body.description).trim() : null, parentId: body.parentId ? String(body.parentId) : null } });
    await audit(user.id, 'CREATE', 'DEPARTMENT', department.id, undefined, department);
    return NextResponse.json(department, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unable to create department.' }, { status: 400 });
  }
}
