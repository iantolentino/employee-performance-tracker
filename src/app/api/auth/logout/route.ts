import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  const token = request.cookies.get('ept_session')?.value;
  try {
    const session = token ? await prisma.session.findUnique({ where: { token } }) : null;
    if (session) {
      await prisma.auditLog.create({ data: { actorId: session.userId, action: 'LOGOUT', entity: 'USER', entityId: session.userId } });
      await prisma.session.delete({ where: { token } });
    }
  } catch {
    // Clearing the browser cookie still makes logout deterministic if the database is unavailable.
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set('ept_session', '', { expires: new Date(0), path: '/' });
  return response;
}
