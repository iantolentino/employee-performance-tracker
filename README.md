# Northstar Performance

Northstar is a custom, data-dense employee performance operations console built with Next.js App Router, TypeScript, Tailwind CSS, Recharts, and Prisma.

## Local development

```bash
npm install
Copy-Item .env.example .env
npm run db:push
npm run db:seed
npm run dev
```

Open `http://localhost:3000` and use the demo admin account:

- Email: `admin@northstar.test`
- Password: `demo1234`

The seed creates 18 employees, four departments, two review cycles, weighted criteria, historical scores, goals, grading bands, settings, and an initial audit event.

## Deploy to Vercel

1. Create a Vercel Postgres-compatible database and copy its PostgreSQL connection string into `DATABASE_URL`.
2. Add `SESSION_SECRET` and `NEXT_PUBLIC_APP_URL` in the Vercel project environment variables.
3. Deploy the repository. The standard Next.js build command runs `prisma generate && next build`.
4. Run the Prisma migration/push workflow against the production database, then run the seed once for the demo environment.

The local schema uses SQLite because Prisma SQLite is the fastest development path. For Vercel Postgres, switch the Prisma datasource provider from `sqlite` to `postgresql` and use the Postgres `DATABASE_URL`; the relational models intentionally use portable scalar status fields so the schema remains compatible across both connectors.

## Later cPanel / Node hosting

- Keep the same Node start command (`npm run build && npm run start`) behind the host's process manager.
- Move `DATABASE_URL` to MySQL/PostgreSQL or keep SQLite on persistent disk; do not use ephemeral local storage in a multi-instance deployment.
- Store uploaded employee photos and logos on persistent disk or an object-storage adapter rather than coupling them to a Vercel-only file API.
- Keep the Prisma client in the standard Node runtime. No Edge runtime APIs or serverless-only assumptions are used.
- Set a long random `SESSION_SECRET` when the signed session layer is introduced; current sessions are opaque, random, database-backed tokens.

## Product phases

The current implementation includes the first functional admin slice: schema and seed, custom auth with bcrypt and lockout, dense employee management views, review cycle scaffolding, goals, analytics, branding/grading configuration, audit-ready data model, and CSV export. Mutation screens are intentionally kept focused for the next implementation pass: wiring each form to Prisma server actions, employee self-service permissions, CSV import, review versioning/comments, PDF/XLSX export, and Vercel environment setup.
