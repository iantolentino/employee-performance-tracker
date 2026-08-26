'use client';

import Link from 'next/link';
import { FormEvent, useEffect, useState } from 'react';

type Department = { id: string; name: string };

export function NewEmployeeForm() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { fetch('/api/departments').then((response) => response.ok ? response.json() : []).then(setDepartments).catch(() => setDepartments([])); }, []);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(''); setMessage('');
    const form = new FormData(event.currentTarget);
    const response = await fetch('/api/employees', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(form.entries())) });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) setError(data.error ?? 'Unable to create employee.');
    else { setMessage(data.temporaryPassword ? `Employee created. Temporary password: ${data.temporaryPassword}` : 'Employee created.'); event.currentTarget.reset(); }
    setBusy(false);
  }
  return <div className="page"><div className="page-heading"><div><div className="eyebrow">People directory / New record</div><h1 className="page-title">Add employee</h1><p className="page-description">Create a profile and place them in the right review rhythm.</p></div></div><section className="panel" style={{ maxWidth: 780 }}><div className="panel-header"><div><h2 className="panel-title">Employee details</h2><p className="panel-subtitle">Fields marked with * are required.</p></div></div><div className="panel-body"><form className="setting-form" onSubmit={submit}><div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}><label>First name *<input name="firstName" placeholder="e.g. Aisha" required /></label><label>Last name *<input name="lastName" placeholder="e.g. Rahman" required /></label></div><div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}><label>Position *<input name="position" placeholder="e.g. Product Manager" required /></label><label>Department *<select name="departmentId" required defaultValue=""><option value="" disabled>Select department</option>{departments.map((department) => <option key={department.id} value={department.id}>{department.name}</option>)}</select></label></div><div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}><label>Hire date *<input name="hireDate" type="date" required /></label><label>Manager ID<input name="managerId" placeholder="Optional employee ID" /></label></div><label>Work email<input name="email" type="email" placeholder="name@northstar.test" /></label>{error && <div className="callout" style={{ color: '#9f2f2f' }} role="alert">{error}</div>}{message && <div className="callout" role="status">{message}</div>}<div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 6 }}><Link href="/employees" className="button button-secondary">Cancel</Link><button className="button button-primary" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save employee'}</button></div></form></div></section></div>;
}
