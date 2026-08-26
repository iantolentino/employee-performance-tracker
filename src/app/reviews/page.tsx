import Link from 'next/link';
import { AppShell } from '@/components/app-shell';
import { ClipboardIcon, PlusIcon } from '@/components/icons';
import { ReviewMetrics } from '@/components/review-metrics';
import { ReviewTable } from '@/components/review-table';

export default function ReviewsPage() { return <AppShell><div className="page"><div className="page-heading"><div><div className="eyebrow">Review engine</div><h1 className="page-title">Reviews</h1><p className="page-description">Run structured, weighted reviews without losing the thread between cycles.</p></div><div style={{ display: 'flex', gap: 8 }}><a className="button button-secondary" href="/api/export?format=pdf"><ClipboardIcon size={14} /> Export report</a><Link href="/reviews/new" className="button button-primary"><PlusIcon size={14} /> New cycle</Link></div></div><ReviewMetrics /><ReviewTable /></div></AppShell>; }
