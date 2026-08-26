import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { ClientAppShell } from './app-shell-client';

export async function AppShell({ children, adminOnly = true }: { children: React.ReactNode; adminOnly?: boolean }) {
  const user = await getSessionUser();
  if (!user) redirect('/login');
  if (adminOnly && user.role !== 'ADMIN') redirect('/forbidden');
  return <ClientAppShell user={{ name: user.employee ? `${user.employee.firstName} ${user.employee.lastName}` : user.username, role: user.role }}>{children}</ClientAppShell>;
}
