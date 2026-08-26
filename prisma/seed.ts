import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const departments = [
  ['Product & Design', 'Product strategy, research, and experience design.'],
  ['Engineering', 'Platform, web, and data engineering.'],
  ['Customer Success', 'Implementation, support, and account partnerships.'],
  ['Operations', 'People, finance, and internal operations.']
] as const;

const people = [
  ['Maya', 'Chen', 'VP Product', 0], ['Jonah', 'Reyes', 'Product Designer', 0], ['Priya', 'Nair', 'Product Manager', 0], ['Leon', 'Brooks', 'Engineering Manager', 1],
  ['Amara', 'Okafor', 'Staff Engineer', 1], ['Theo', 'Martin', 'Frontend Engineer', 1], ['Sofia', 'Kowalski', 'Backend Engineer', 1], ['Eli', 'Morgan', 'Data Engineer', 1],
  ['Nora', 'Patel', 'CS Director', 2], ['Marco', 'Santos', 'Customer Success Manager', 2], ['Hana', 'Kim', 'Implementation Lead', 2], ['Owen', 'Price', 'Support Specialist', 2],
  ['Claire', 'Davis', 'People Operations Lead', 3], ['Ibrahim', 'Hassan', 'Recruiting Partner', 3], ['Tessa', 'Wong', 'Finance Analyst', 3], ['Mateo', 'Silva', 'Workplace Coordinator', 3],
  ['Lena', 'Adams', 'QA Engineer', 1], ['Samir', 'Shah', 'Product Analyst', 0]
] as const;

async function main() {
  await prisma.reviewScore.deleteMany();
  await prisma.session.deleteMany();
  await prisma.resetToken.deleteMany();
  await prisma.reviewComment.deleteMany();
  await prisma.reviewHistory.deleteMany();
  await prisma.review.deleteMany();
  await prisma.goal.deleteMany();
  await prisma.reviewCriteria.deleteMany();
  await prisma.reviewCycle.deleteMany();
  await prisma.reviewTemplate.deleteMany();
  await prisma.kpiValue.deleteMany();
  await prisma.kpiDefinition.deleteMany();
  await prisma.employee.deleteMany();
  await prisma.department.deleteMany();
  await prisma.user.deleteMany();
  await prisma.gradingScale.deleteMany();
  await prisma.settings.deleteMany();

  const createdDepartments = await Promise.all(departments.map(([name, description]) => prisma.department.create({ data: { name, description } })));
  const passwordHash = await bcrypt.hash('demo1234', 10);
  const admin = await prisma.user.create({ data: { email: 'admin@northstar.test', username: 'admin', passwordHash, role: 'ADMIN' } });
  const template = await prisma.reviewTemplate.create({ data: { name: 'Northstar Core Review', criteria: { create: [
    { name: 'Impact', description: 'Outcomes delivered against the role charter.', weight: 0.35, sortOrder: 1 },
    { name: 'Craft', description: 'Quality, judgment, and operating discipline.', weight: 0.25, sortOrder: 2 },
    { name: 'Collaboration', description: 'How effectively work moves through the team.', weight: 0.2, sortOrder: 3 },
    { name: 'Growth', description: 'Learning velocity and ownership of development.', weight: 0.2, sortOrder: 4 }
  ] } } });
  const q2 = await prisma.reviewCycle.create({ data: { name: 'Q2 2026 Performance Review', type: 'QUARTERLY', startDate: new Date('2026-04-01'), endDate: new Date('2026-06-30'), dueDate: new Date('2026-07-15'), templateId: template.id } });
  const q1 = await prisma.reviewCycle.create({ data: { name: 'Q1 2026 Performance Review', type: 'QUARTERLY', startDate: new Date('2026-01-01'), endDate: new Date('2026-03-31'), dueDate: new Date('2026-04-15'), templateId: template.id } });
  const criteria = await prisma.reviewCriteria.findMany({ where: { templateId: template.id }, orderBy: { sortOrder: 'asc' } });

  const createdEmployees = [];
  for (let index = 0; index < people.length; index += 1) {
    const [firstName, lastName, position, departmentIndex] = people[index];
    const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}@northstar.test`;
    const user = await prisma.user.create({ data: { email, username: `${firstName.toLowerCase()}.${lastName.toLowerCase()}`, passwordHash, role: 'EMPLOYEE' } });
    const employee = await prisma.employee.create({ data: {
      firstName, lastName, position, userId: user.id, departmentId: createdDepartments[departmentIndex].id,
      hireDate: new Date(`202${index % 4 + 2}-${String(index % 9 + 1).padStart(2, '0')}-15`), status: index === 15 ? 'INACTIVE' : 'ACTIVE'
    } });
    createdEmployees.push(employee);
  }

  const managerMap = new Map<number, string>([[1, createdEmployees[0].id], [2, createdEmployees[3].id], [3, createdEmployees[8].id]]);
  for (let index = 0; index < createdEmployees.length; index += 1) {
    const employee = createdEmployees[index];
    if (managerMap.has(people[index][3])) await prisma.employee.update({ where: { id: employee.id }, data: { managerId: managerMap.get(people[index][3]) } });
  }

  const scores = [4.7, 4.4, 4.1, 3.8, 4.9, 4.6, 3.5, 4.2, 4.8, 4.0, 3.7, 3.2, 4.5, 4.3, 3.9, 3.1, 3.6, 4.6];
  for (let index = 0; index < createdEmployees.length; index += 1) {
    const employee = createdEmployees[index];
    const base = scores[index];
    await prisma.review.create({ data: { employeeId: employee.id, cycleId: q1.id, reviewerId: admin.id, reviewerType: 'ADMIN', status: 'APPROVED', overallScore: base, overallGrade: base >= 4.5 ? 'Exceeds' : base >= 3.8 ? 'Strong' : 'Developing', submittedAt: new Date('2026-04-10'), approvedAt: new Date('2026-04-12'), scores: { create: criteria.map((criterion, criterionIndex) => ({ criteriaId: criterion.id, score: Math.min(5, Math.max(1, base + (criterionIndex - 1) * 0.1)), comment: 'Clear progress against the quarter charter.' })) } } });
    if (index < 12) await prisma.review.create({ data: { employeeId: employee.id, cycleId: q2.id, reviewerId: admin.id, reviewerType: 'ADMIN', status: index < 7 ? 'APPROVED' : 'SUBMITTED', overallScore: index < 7 ? base + 0.15 : null, overallGrade: index < 7 ? 'Strong' : null, submittedAt: index < 7 ? new Date('2026-07-10') : new Date('2026-07-11'), approvedAt: index < 7 ? new Date('2026-07-12') : null } });
    await prisma.goal.create({ data: { employeeId: employee.id, cycleId: q2.id, title: index % 3 === 0 ? 'Ship a measurable customer outcome' : index % 3 === 1 ? 'Raise craft quality through a weekly practice' : 'Make cross-team execution more predictable', description: 'Define the success signal with the manager and review progress in the monthly check-in.', dueDate: new Date('2026-09-30'), progress: Math.min(96, 34 + index * 3), status: index % 5 === 0 ? 'AT_RISK' : 'IN_PROGRESS' } });
  }

  await prisma.gradingScale.createMany({ data: [
    { label: 'Exceptional', minScore: 4.5, maxScore: 5, sortOrder: 1 }, { label: 'Strong', minScore: 3.8, maxScore: 4.49, sortOrder: 2 },
    { label: 'Developing', minScore: 3, maxScore: 3.79, sortOrder: 3 }, { label: 'Needs focus', minScore: 0, maxScore: 2.99, sortOrder: 4 }
  ] });
  await prisma.settings.create({ data: { companyName: 'Northstar Labs' } });
  await prisma.auditLog.create({ data: { actorId: admin.id, action: 'SEED', entity: 'SYSTEM', after: JSON.stringify({ demo: true }) } });
  console.log(`Seeded ${createdEmployees.length} employees and two review cycles. Demo password: demo1234`);
}

main().catch((error) => { console.error(error); process.exit(1); }).finally(() => prisma.$disconnect());
