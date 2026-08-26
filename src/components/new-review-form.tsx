'use client';

import Link from 'next/link';
import { FormEvent, useEffect, useState } from 'react';

type Template = { id: string; name: string; criteria: { id: string; name: string; weight: number }[] };

export function NewReviewForm() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { fetch('/api/review-templates').then((response) => response.ok ? response.json() : []).then(setTemplates).catch(() => setTemplates([])); }, []);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(''); setMessage('');
    const data = Object.fromEntries(new FormData(event.currentTarget).entries());
    const response = await fetch('/api/review-cycles', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) setError(result.error ?? 'Unable to create review cycle.');
    else { setMessage('Draft review cycle created.'); event.currentTarget.reset(); }
    setBusy(false);
  }
  const selected = templates[0];
  return <div className="page"><div className="page-heading"><div><div className="eyebrow">Review engine / New cycle</div><h1 className="page-title">Start a review cycle</h1><p className="page-description">A cycle creates review records from the selected criteria template. Nothing is overwritten.</p></div></div><section className="panel" style={{ maxWidth: 780 }}><div className="panel-header"><div><h2 className="panel-title">Cycle setup</h2><p className="panel-subtitle">Review criteria are stored and editable, not hardcoded in the UI.</p></div></div><div className="panel-body"><form className="setting-form" onSubmit={submit}><label>Cycle name *<input name="name" defaultValue="Q3 2026 Performance Review" required /></label><div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}><label>Cadence<select name="type" defaultValue="QUARTERLY"><option value="QUARTERLY">Quarterly</option><option value="MONTHLY">Monthly</option><option value="ANNUAL">Annual</option><option value="CUSTOM">Custom range</option></select></label><label>Start date<input name="startDate" type="date" defaultValue="2026-07-01" required /></label><label>End date<input name="endDate" type="date" defaultValue="2026-09-30" required /></label></div><label>Due date<input name="dueDate" type="date" defaultValue="2026-10-15" required /></label><label>Criteria template<select name="templateId" defaultValue=""><option value="">No template</option>{templates.map((template) => <option key={template.id} value={template.id}>{template.name}</option>)}</select></label><div className="callout"><strong>Included criteria</strong><p>{selected ? selected.criteria.map((criterion) => `${criterion.name} (${Math.round(criterion.weight * 100)}%)`).join(' · ') : 'Loading configured templates…'}</p></div>{error && <div className="callout" style={{ color: '#9f2f2f' }} role="alert">{error}</div>}{message && <div className="callout" role="status">{message}</div>}<div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 6 }}><Link href="/reviews" className="button button-secondary">Cancel</Link><button className="button button-primary" type="submit" disabled={busy}>{busy ? 'Creating…' : 'Create draft cycle'}</button></div></form></div></section></div>;
}
