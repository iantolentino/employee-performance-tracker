import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';
import { audit } from '@/lib/audit';

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  return NextResponse.json(await prisma.settings.findFirst());
}

export async function PATCH(request: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  try {
    const current = await prisma.settings.findFirst();
    const body = await request.json();
    const companyName = String(body.companyName ?? '').trim();
    const primaryColor = String(body.primaryColor ?? '').trim();
    const accentColor = String(body.accentColor ?? '').trim();
    if (!companyName || !/^#[0-9a-f]{6}$/i.test(primaryColor) || !/^#[0-9a-f]{6}$/i.test(accentColor)) throw new Error('Company name and valid six-digit colors are required.');
    const settings = current
      ? await prisma.settings.update({ where: { id: current.id }, data: { companyName, logoUrl: body.logoUrl ? String(body.logoUrl).trim() : null, primaryColor, accentColor } })
      : await prisma.settings.create({ data: { companyName, logoUrl: body.logoUrl ? String(body.logoUrl).trim() : null, primaryColor, accentColor } });
    await audit(user.id, 'UPDATE', 'SETTINGS', settings.id, current, settings);
    return NextResponse.json(settings);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unable to save settings.' }, { status: 400 });
  }
}
