'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { BellIcon, ChartIcon, ClipboardIcon, GridIcon, LogoutIcon, PeopleIcon, SettingsIcon, TargetIcon } from './icons';

const adminNav = [
  { href: '/dashboard', label: 'Overview', icon: GridIcon },
  { href: '/employees', label: 'Employees', icon: PeopleIcon },
  { href: '/departments', label: 'Departments', icon: PeopleIcon },
  { href: '/reviews', label: 'Reviews', icon: ClipboardIcon },
  { href: '/goals', label: 'Goals', icon: TargetIcon },
  { href: '/analytics', label: 'Analytics', icon: ChartIcon },
  { href: '/audit', label: 'Audit trail', icon: ClipboardIcon },
  { href: '/settings', label: 'Configuration', icon: SettingsIcon }
];

export function ClientAppShell({ children, user }: { children: React.ReactNode; user: { name: string; role: string } }) {
  const pathname = usePathname();
  const router = useRouter();
  async function logout() { await fetch('/api/auth/logout', { method: 'POST' }); router.push('/login'); router.refresh(); }
  const nav = user.role === 'ADMIN' ? adminNav : [{ href: '/me', label: 'My performance', icon: GridIcon }];
  const current = nav.find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`));
  return <div className="app-shell">
    <aside className="sidebar">
      <Link href="/dashboard" className="brand" aria-label="Northstar Performance home">
        <span className="brand-mark"><ChartIcon size={18} /></span>
        <span><span className="brand-title">northstar</span><span className="brand-subtitle">performance ops</span></span>
      </Link>
      <nav aria-label="Main navigation">
        <div className="nav-label">Workspace</div>
        {nav.slice(0, 5).map(({ href, label, icon: Icon }) => <Link key={href} href={href} className={`nav-link ${current?.href === href ? 'active' : ''}`}><Icon size={16} /><span>{label}</span></Link>)}
        {user.role === 'ADMIN' && <><div className="nav-label">Admin</div>{nav.slice(5).map(({ href, label, icon: Icon }) => <Link key={href} href={href} className={`nav-link ${current?.href === href ? 'active' : ''}`}><Icon size={16} /><span>{label}</span></Link>)}</>}
      </nav>
      <div className="sidebar-bottom">
        <div className="account-card"><div className="avatar dark">{user.name.split(' ').map((part) => part[0]).join('').slice(0, 2)}</div><div><div className="account-name">{user.name}</div><div className="account-role">{user.role === 'ADMIN' ? 'Administrator' : 'Employee'}</div></div><button className="icon-button" aria-label="Log out" onClick={logout} style={{ marginLeft: 'auto', color: '#9db5dc' }}><LogoutIcon size={15} /></button></div>
      </div>
    </aside>
    <div className="main-column">
      <header className="topbar"><div className="crumb">Workspace / <strong>{current?.label ?? 'Overview'}</strong></div><div className="top-actions"><div className="presence"><span className="presence-dot" /> System operational</div><button className="icon-button" aria-label="Open notifications"><BellIcon size={17} /></button></div></header>
      <main>{children}</main>
    </div>
  </div>;
}
