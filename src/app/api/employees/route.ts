import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';
import { audit } from '@/lib/audit';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';

function normalizeEmployee(body: Record<string, unknown>) {
  const firstName = String(body.firstName ?? '').trim(); const lastName = String(body.lastName ?? '').trim(); const position = String(body.position ?? '').trim(); const departmentId = String(body.departmentId ?? '').trim(); const hireDate = new Date(String(body.hireDate ?? ''));
  if (!firstName || !lastName || !position || !departmentId || Number.isNaN(hireDate.getTime())) throw new Error('First name, last name, position, department, and a valid hire date are required.');
  const email = body.email ? String(body.email).trim().toLowerCase() : null;
  if (email && !/^\S+@\S+\.\S+$/.test(email)) throw new Error('Provide a valid work email.');
  return { firstName, lastName, position, departmentId, hireDate, managerId: body.managerId ? String(body.managerId) : null, photoUrl: body.photoUrl ? String(body.photoUrl) : null, status: body.status === 'INACTIVE' ? 'INACTIVE' : 'ACTIVE', email };
}

export async function GET(request: Request) {
  const user = await getSessionUser(); if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  const url = new URL(request.url); const q = url.searchParams.get('q')?.trim(); const departmentId = url.searchParams.get('departmentId'); const status = url.searchParams.get('status');
  const employees = await prisma.employee.findMany({ where: { deletedAt: null, ...(q ? { OR: [{ firstName: { contains: q } }, { lastName: { contains: q } }, { position: { contains: q } }] } : {}), ...(departmentId ? { departmentId } : {}), ...(status ? { status } : {}) }, include: { department: true, manager: true, reviews: { where: { deletedAt: null }, select: { overallScore: true, createdAt: true }, orderBy: { createdAt: 'desc' }, take: 2 }, goals: { where: { deletedAt: null }, select: { progress: true } } }, orderBy: [{ lastName: 'asc' }, { firstName: 'asc' }] });
  return NextResponse.json(employees);
}

export async function POST(request: Request) {
  const user = await getSessionUser(); if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  try {
    const normalized = normalizeEmployee(await request.json());
    const temporaryPassword = normalized.email ? `Temp-${randomUUID().slice(0, 8)}!` : null;
    const employee = await prisma.$transaction(async (tx) => {
      const userRecord = normalized.email ? await tx.user.create({ data: { email: normalized.email, username: normalized.email.split('@')[0], passwordHash: await bcrypt.hash(temporaryPassword!, 10), role: 'EMPLOYEE' } }) : null;
      return tx.employee.create({ data: { firstName: normalized.firstName, lastName: normalized.lastName, position: normalized.position, departmentId: normalized.departmentId, hireDate: normalized.hireDate, managerId: normalized.managerId, photoUrl: normalized.photoUrl, status: normalized.status, userId: userRecord?.id ?? null }, include: { department: true, manager: true } });
    });
    await audit(user.id, 'CREATE', 'EMPLOYEE', employee.id, undefined, employee);
    return NextResponse.json({ employee, temporaryPassword }, { status: 201 });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : 'Unable to create employee.' }, { status: 400 }); }
}
