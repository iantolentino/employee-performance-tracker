import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { audit } from '@/lib/audit';

export async function POST(request: Request) {
  try {
    const { token, password } = await request.json().catch(() => ({}));
    if (typeof password !== 'string' || password.length < 8) return NextResponse.json({ error: 'Password must be at least 8 characters.' }, { status: 400 });
    const reset = await prisma.resetToken.findUnique({ where: { token } });
    if (!reset || reset.usedAt || reset.expiresAt <= new Date()) return NextResponse.json({ error: 'That reset token is invalid or expired.' }, { status: 400 });
    const passwordHash = await bcrypt.hash(password, 10);
    await prisma.$transaction([prisma.user.update({ where: { id: reset.userId }, data: { passwordHash, failedAttempts: 0, lockedUntil: null } }), prisma.resetToken.update({ where: { id: reset.id }, data: { usedAt: new Date() } })]);
    await audit(reset.userId, 'PASSWORD_RESET_COMPLETED', 'USER', reset.userId);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Password reset is temporarily unavailable.' }, { status: 503 });
  }
}
