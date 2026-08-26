import Link from 'next/link';
import { AppShell } from '@/components/app-shell';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export default async function AuditPage() {
  await requireAdmin();
  const entries = await prisma.auditLog.findMany({ take: 100, include: { actor: { select: { username: true } } }, orderBy: { createdAt: 'desc' } });
  return <AppShell><div className="page"><div className="page-heading"><div><div className="eyebrow">System administration</div><h1 className="page-title">Audit trail</h1><p className="page-description">Every tracked action includes its actor, timestamp, entity, and before/after snapshot when applicable.</p></div><Link href="/settings" className="button button-secondary">Configuration</Link></div><section className="panel"><div className="table-wrap"><table className="data-table"><thead><tr><th>When</th><th>Actor</th><th>Action</th><th>Entity</th><th>Record</th></tr></thead><tbody>{entries.map((entry) => <tr key={entry.id}><td>{entry.createdAt.toLocaleString()}</td><td>{entry.actor?.username ?? 'System'}</td><td>{entry.action}</td><td>{entry.entity}</td><td>{entry.entityId ?? '—'}</td></tr>)}</tbody></table>{!entries.length && <div className="empty-state"><strong>No audit entries</strong>Tracked changes will appear here.</div>}</div></section></div></AppShell>;
}
