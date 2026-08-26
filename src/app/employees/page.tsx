import { AppShell } from '@/components/app-shell';
import { EmployeeTable } from '@/components/employee-table';
import { PeopleIcon } from '@/components/icons';
import { requireAdmin } from '@/lib/auth';
export default async function EmployeesPage() { await requireAdmin(); return <AppShell><div className="page"><div className="page-heading"><div><div className="eyebrow">People directory</div><h1 className="page-title">Employees</h1><p className="page-description">A working view of every person, their team context, latest score, and current goals.</p></div><div className="presence"><span className="presence-dot" /> Directory synced 4 min ago</div></div><EmployeeTable /></div></AppShell>; }
