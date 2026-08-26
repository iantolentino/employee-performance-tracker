import Link from 'next/link';
export default function ForbiddenPage() { return <main className="login-page"><section className="login-card"><h1 className="login-heading">Access restricted.</h1><p className="login-copy">This workspace view is available to Admin accounts only.</p><Link className="button button-primary" href="/login">Return to sign in</Link></section></main>; }
