import { randomBytes } from 'crypto';
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';

const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 15;

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const identifier = String(body.email ?? '').trim().toLowerCase();
    const password = String(body.password ?? '');
    const user = await prisma.user.findFirst({ where: { OR: [{ email: identifier }, { username: identifier }] } });
    if (!user) return NextResponse.json({ error: 'That login did not match our records.' }, { status: 401 });
    if (user.lockedUntil && user.lockedUntil > new Date()) return NextResponse.json({ error: 'This account is temporarily locked. Try again in a few minutes.' }, { status: 423 });
    if (!(await bcrypt.compare(password, user.passwordHash))) {
      const failedAttempts = user.failedAttempts + 1;
      await prisma.user.update({ where: { id: user.id }, data: { failedAttempts, lockedUntil: failedAttempts >= MAX_ATTEMPTS ? new Date(Date.now() + LOCK_MINUTES * 60 * 1000) : null } });
      await prisma.auditLog.create({ data: { actorId: user.id, action: 'LOGIN_FAILED', entity: 'USER', entityId: user.id } });
      return NextResponse.json({ error: 'That login did not match our records.' }, { status: 401 });
    }
    const remember = Boolean(body.remember);
    const expiresAt = new Date(Date.now() + (remember ? 30 * 24 * 60 * 60 * 1000 : 8 * 60 * 60 * 1000));
    const token = randomBytes(32).toString('hex');
    await prisma.user.update({ where: { id: user.id }, data: { failedAttempts: 0, lockedUntil: null, rememberSession: remember } });
    await prisma.session.create({ data: { token, userId: user.id, expiresAt } });
    await prisma.auditLog.create({ data: { actorId: user.id, action: 'LOGIN', entity: 'USER', entityId: user.id } });
    const response = NextResponse.json({ ok: true, role: user.role });
    response.cookies.set('ept_session', token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', expires: expiresAt, path: '/' });
    return response;
  } catch {
    return NextResponse.json({ error: 'Sign-in is temporarily unavailable. Configure the database connection and try again.' }, { status: 503 });
  }
}
