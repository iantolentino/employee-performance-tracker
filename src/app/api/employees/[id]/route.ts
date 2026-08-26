import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';
import { audit } from '@/lib/audit';

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const user = await getSessionUser(); if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  const before = await prisma.employee.findUnique({ where: { id: params.id } }); if (!before || before.deletedAt) return NextResponse.json({ error: 'Employee not found.' }, { status: 404 });
  try {
    const body = await request.json(); const data: Record<string, unknown> = {};
    for (const field of ['firstName', 'lastName', 'position', 'departmentId', 'managerId', 'photoUrl']) if (body[field] !== undefined) data[field] = body[field] === '' ? null : String(body[field]).trim();
    if (body.status !== undefined) { if (!['ACTIVE', 'INACTIVE'].includes(String(body.status))) throw new Error('Status must be ACTIVE or INACTIVE.'); data.status = String(body.status); }
    if (body.hireDate !== undefined) { const date = new Date(String(body.hireDate)); if (Number.isNaN(date.getTime())) throw new Error('Hire date must be valid.'); data.hireDate = date; }
    if (data.firstName === '' || data.lastName === '' || data.position === '') throw new Error('Name and position cannot be empty.');
    const employee = await prisma.employee.update({ where: { id: params.id }, data, include: { department: true, manager: true } }); await audit(user.id, 'UPDATE', 'EMPLOYEE', employee.id, before, employee); return NextResponse.json(employee);
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : 'Unable to update employee.' }, { status: 400 }); }
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  const user = await getSessionUser(); if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  const before = await prisma.employee.findUnique({ where: { id: params.id } }); if (!before || before.deletedAt) return NextResponse.json({ error: 'Employee not found.' }, { status: 404 });
  const employee = await prisma.employee.update({ where: { id: params.id }, data: { deletedAt: new Date(), status: 'ARCHIVED' } }); await audit(user.id, 'SOFT_DELETE', 'EMPLOYEE', employee.id, before, employee); return NextResponse.json({ ok: true });
}
