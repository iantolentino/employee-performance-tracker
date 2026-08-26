import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { prisma } from './prisma';

export async function getSessionUser() {
  const token = cookies().get('ept_session')?.value;
  if (!token) return null;
  try {
    const session = await prisma.session.findUnique({ where: { token }, include: { user: { include: { employee: true } } } });
    if (!session || session.expiresAt <= new Date()) return null;
    return session.user;
  } catch {
    return null;
  }
}

export async function requireAdmin() {
  const user = await getSessionUser();
  if (!user) redirect('/login');
  if (user.role !== 'ADMIN') redirect('/forbidden');
  return user;
}

export async function requireUser() {
  const user = await getSessionUser();
  if (!user) redirect('/login');
  return user;
}
