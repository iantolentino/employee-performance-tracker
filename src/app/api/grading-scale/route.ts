import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';
import { audit } from '@/lib/audit';

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  return NextResponse.json(await prisma.gradingScale.findMany({ orderBy: { sortOrder: 'asc' } }));
}

export async function PATCH(request: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  try {
    const bands = await request.json();
    if (!Array.isArray(bands) || !bands.length || bands.some((band) => !String(band.label ?? '').trim() || !Number.isFinite(Number(band.minScore)) || !Number.isFinite(Number(band.maxScore)) || Number(band.minScore) < 0 || Number(band.maxScore) > 5 || Number(band.minScore) > Number(band.maxScore))) throw new Error('Each grade band needs a label and a valid 0–5 range.');
    const before = await prisma.gradingScale.findMany({ orderBy: { sortOrder: 'asc' } });
    await prisma.$transaction(async (tx) => {
      await tx.gradingScale.deleteMany();
      await tx.gradingScale.createMany({ data: bands.map((band, index) => ({ label: String(band.label).trim(), minScore: Number(band.minScore), maxScore: Number(band.maxScore), sortOrder: index + 1 })) });
    });
    const after = await prisma.gradingScale.findMany({ orderBy: { sortOrder: 'asc' } });
    await audit(user.id, 'UPDATE', 'GRADING_SCALE', 'default', before, after);
    return NextResponse.json(after);
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : 'Unable to save grading scale.' }, { status: 400 }); }
}
