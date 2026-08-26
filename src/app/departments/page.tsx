import { AppShell } from '@/components/app-shell';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export default async function DepartmentsPage() {
  await requireAdmin();
  const departments = await prisma.department.findMany({ where: { deletedAt: null }, include: { parent: true, employees: { where: { deletedAt: null }, select: { id: true } } }, orderBy: { name: 'asc' } });
  return <AppShell><div className="page"><div className="page-heading"><div><div className="eyebrow">People directory</div><h1 className="page-title">Departments</h1><p className="page-description">The active department/team hierarchy used by employee records and review filters.</p></div></div><section className="panel"><div className="table-wrap"><table className="data-table"><thead><tr><th>Department</th><th>Parent team</th><th>People</th></tr></thead><tbody>{departments.map((department) => <tr key={department.id}><td><strong>{department.name}</strong><div className="person-meta">{department.description}</div></td><td>{department.parent?.name ?? 'Top level'}</td><td>{department.employees.length}</td></tr>)}</tbody></table></div></section></div></AppShell>;
}
