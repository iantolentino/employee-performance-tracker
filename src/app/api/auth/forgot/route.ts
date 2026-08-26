import { randomBytes } from 'crypto';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { audit } from '@/lib/audit';

export async function POST(request: Request) {
  try {
    const { email } = await request.json().catch(() => ({}));
    const identifier = String(email ?? '').trim().toLowerCase();
    const user = await prisma.user.findFirst({ where: { OR: [{ email: identifier }, { username: identifier }] } });
    if (!user) return NextResponse.json({ message: 'If an account exists, a reset link has been issued.' });
    const token = randomBytes(32).toString('hex');
    await prisma.resetToken.create({ data: { token, userId: user.id, expiresAt: new Date(Date.now() + 30 * 60 * 1000) } });
    await audit(user.id, 'PASSWORD_RESET_REQUESTED', 'USER', user.id);
    if (process.env.NODE_ENV !== 'production') console.log(`[reset-token] ${user.email}: ${token}`);
    return NextResponse.json({ message: 'If an account exists, a reset link has been issued.', ...(process.env.NODE_ENV !== 'production' ? { token } : {}) });
  } catch {
    return NextResponse.json({ error: 'Password reset is temporarily unavailable.' }, { status: 503 });
  }
}
