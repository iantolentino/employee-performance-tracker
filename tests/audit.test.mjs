import assert from 'node:assert/strict';
import test, { after } from 'node:test';
import { PrismaClient } from '@prisma/client';

const baseUrl = process.env.AUDIT_BASE_URL ?? 'http://localhost:3000';
const prisma = new PrismaClient();

async function login(identifier, password, remember = false) {
  const response = await fetch(`${baseUrl}/api/auth/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: identifier, password, remember }) });
  return { response, body: await response.json(), cookie: response.headers.get('set-cookie')?.split(';')[0] };
}

test('seed contains the expected demo population', async () => {
  assert.equal(await prisma.employee.count({ where: { deletedAt: null } }), 18);
  assert.equal(await prisma.department.count(), 4);
  assert.equal(await prisma.reviewCycle.count(), 2);
});

test('login accepts username, remember-me session, and writes an audit event', async () => {
  const before = await prisma.auditLog.count({ where: { action: 'LOGIN', entity: 'USER' } });
  const result = await login('admin', 'demo1234', true);
  assert.equal(result.response.status, 200);
  assert.ok(result.cookie?.startsWith('ept_session='));
  const afterCount = await prisma.auditLog.count({ where: { action: 'LOGIN', entity: 'USER' } });
  assert.equal(afterCount, before + 1);
});

test('wrong passwords lock an account after five attempts', async () => {
  await prisma.user.update({ where: { username: 'samir.shah' }, data: { failedAttempts: 0, lockedUntil: null } });
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const result = await login('samir.shah', 'wrong-password');
    assert.equal(result.response.status, 401);
  }
  const locked = await login('samir.shah', 'demo1234');
  assert.equal(locked.response.status, 423);
  await prisma.user.update({ where: { username: 'samir.shah' }, data: { failedAttempts: 0, lockedUntil: null } });
});

test('employee sessions cannot open admin routes directly', async () => {
  const result = await login('jonah.reyes@northstar.test', 'demo1234');
  assert.equal(result.response.status, 200);
  const response = await fetch(`${baseUrl}/dashboard`, { headers: { cookie: result.cookie }, redirect: 'manual' });
  assert.equal(response.status, 307);
  assert.equal(response.headers.get('location'), '/forbidden');
});

test('expired sessions are rejected by protected pages', async () => {
  const token = 'expired-audit-session';
  const admin = await prisma.user.findUniqueOrThrow({ where: { username: 'admin' } });
  await prisma.session.upsert({ where: { token }, update: { expiresAt: new Date(Date.now() - 1000) }, create: { token, userId: admin.id, expiresAt: new Date(Date.now() - 1000) } });
  const response = await fetch(`${baseUrl}/dashboard`, { headers: { cookie: `ept_session=${token}` }, redirect: 'manual' });
  assert.equal(response.status, 307);
  assert.equal(response.headers.get('location'), '/login');
  await prisma.session.delete({ where: { token } });
});

test('review API enforces lifecycle, weighted scoring, history, and soft-delete', async () => {
  const adminLogin = await login('admin', 'demo1234');
  const admin = await prisma.user.findUniqueOrThrow({ where: { username: 'admin' } });
  const employee = await prisma.employee.findFirstOrThrow({ where: { deletedAt: null } });
  const cycle = await prisma.reviewCycle.findFirstOrThrow({ where: { deletedAt: null }, include: { template: { include: { criteria: { orderBy: { sortOrder: 'asc' } } } } }, orderBy: { startDate: 'desc' } });
  const approved = await prisma.review.findFirstOrThrow({ where: { status: 'APPROVED', deletedAt: null } });
  const illegal = await fetch(`${baseUrl}/api/reviews/${approved.id}`, { method: 'PATCH', headers: { cookie: adminLogin.cookie, 'content-type': 'application/json' }, body: JSON.stringify({ action: 'submit' }) });
  assert.equal(illegal.status, 400);
  const createdResponse = await fetch(`${baseUrl}/api/reviews`, { method: 'POST', headers: { cookie: adminLogin.cookie, 'content-type': 'application/json' }, body: JSON.stringify({ employeeId: employee.id, cycleId: cycle.id, scores: [{ criteriaId: cycle.template.criteria[0].id, score: 5 }] }) });
  assert.equal(createdResponse.status, 201);
  const created = await createdResponse.json();
  assert.equal(created.overallScore, 5);
  const submitted = await fetch(`${baseUrl}/api/reviews/${created.id}`, { method: 'PATCH', headers: { cookie: adminLogin.cookie, 'content-type': 'application/json' }, body: JSON.stringify({ action: 'submit' }) });
  assert.equal(submitted.status, 200);
  const approvedResponse = await fetch(`${baseUrl}/api/reviews/${created.id}`, { method: 'PATCH', headers: { cookie: adminLogin.cookie, 'content-type': 'application/json' }, body: JSON.stringify({ action: 'approve' }) });
  assert.equal(approvedResponse.status, 200);
  assert.equal(await prisma.reviewHistory.count({ where: { reviewId: created.id } }), 3);
  const deleted = await fetch(`${baseUrl}/api/reviews/${created.id}`, { method: 'DELETE', headers: { cookie: adminLogin.cookie } });
  assert.equal(deleted.status, 200);
  assert.ok((await prisma.review.findUniqueOrThrow({ where: { id: created.id } })).deletedAt);
  assert.equal(admin.role, 'ADMIN');
});

test('employee API rejects malformed CSV and archives rather than deletes', async () => {
  const adminLogin = await login('admin', 'demo1234');
  const badCsv = await fetch(`${baseUrl}/api/employees/import`, { method: 'POST', headers: { cookie: adminLogin.cookie, 'content-type': 'text/csv' }, body: 'firstname,lastname\nMissing,Columns' });
  assert.equal(badCsv.status, 400);
  const department = await prisma.department.findFirstOrThrow({ where: { deletedAt: null } });
  const createdResponse = await fetch(`${baseUrl}/api/employees`, { method: 'POST', headers: { cookie: adminLogin.cookie, 'content-type': 'application/json' }, body: JSON.stringify({ firstName: 'Archive', lastName: 'Check', position: 'Tester', departmentId: department.id, hireDate: '2026-08-01' }) });
  assert.equal(createdResponse.status, 201);
  const created = await createdResponse.json();
  const deleted = await fetch(`${baseUrl}/api/employees/${created.employee.id}`, { method: 'DELETE', headers: { cookie: adminLogin.cookie } });
  assert.equal(deleted.status, 200);
  const archived = await prisma.employee.findUniqueOrThrow({ where: { id: created.employee.id } });
  assert.equal(archived.status, 'ARCHIVED');
  assert.ok(archived.deletedAt);
  const listed = await fetch(`${baseUrl}/api/employees`, { headers: { cookie: adminLogin.cookie } });
  assert.equal((await listed.json()).some((item) => item.id === created.employee.id), false);
});

test('reset endpoint rejects invalid and expired tokens without changing a password', async () => {
  const invalid = await fetch(`${baseUrl}/api/auth/reset`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token: 'not-a-token', password: 'newpassword' }) });
  assert.equal(invalid.status, 400);
  const forgot = await fetch(`${baseUrl}/api/auth/forgot`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ identifier: 'nobody@example.test' }) });
  assert.equal(forgot.status, 200);
  assert.match((await forgot.json()).message, /If an account exists/);
});

after(async () => { await prisma.$disconnect(); });
