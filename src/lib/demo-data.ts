import type { Employee, Review } from './types';

export const employees: Employee[] = [
  { id: 'maya-chen', name: 'Maya Chen', initials: 'MC', position: 'VP Product', department: 'Product & Design', manager: 'Executive team', status: 'Active', score: 4.7, trend: 8, lastReview: '12 Jul 2026', reviewStatus: 'APPROVED', goals: 3, goalProgress: 82 },
  { id: 'jonah-reyes', name: 'Jonah Reyes', initials: 'JR', position: 'Product Designer', department: 'Product & Design', manager: 'Maya Chen', status: 'Active', score: 4.4, trend: 5, lastReview: '12 Jul 2026', reviewStatus: 'APPROVED', goals: 3, goalProgress: 76 },
  { id: 'priya-nair', name: 'Priya Nair', initials: 'PN', position: 'Product Manager', department: 'Product & Design', manager: 'Maya Chen', status: 'Active', score: 4.1, trend: 2, lastReview: '12 Jul 2026', reviewStatus: 'APPROVED', goals: 3, goalProgress: 68 },
  { id: 'leon-brooks', name: 'Leon Brooks', initials: 'LB', position: 'Engineering Manager', department: 'Engineering', manager: 'Maya Chen', status: 'Active', score: 3.8, trend: -3, lastReview: '11 Jul 2026', reviewStatus: 'SUBMITTED', goals: 3, goalProgress: 61 },
  { id: 'amara-okafor', name: 'Amara Okafor', initials: 'AO', position: 'Staff Engineer', department: 'Engineering', manager: 'Leon Brooks', status: 'Active', score: 4.9, trend: 11, lastReview: '12 Jul 2026', reviewStatus: 'APPROVED', goals: 3, goalProgress: 91 },
  { id: 'theo-martin', name: 'Theo Martin', initials: 'TM', position: 'Frontend Engineer', department: 'Engineering', manager: 'Leon Brooks', status: 'Active', score: 4.6, trend: 6, lastReview: '12 Jul 2026', reviewStatus: 'APPROVED', goals: 3, goalProgress: 84 },
  { id: 'sofia-kowalski', name: 'Sofia Kowalski', initials: 'SK', position: 'Backend Engineer', department: 'Engineering', manager: 'Leon Brooks', status: 'Active', score: 3.5, trend: -7, lastReview: '—', reviewStatus: 'SUBMITTED', goals: 3, goalProgress: 49 },
  { id: 'eli-morgan', name: 'Eli Morgan', initials: 'EM', position: 'Data Engineer', department: 'Engineering', manager: 'Leon Brooks', status: 'Active', score: 4.2, trend: 4, lastReview: '12 Jul 2026', reviewStatus: 'APPROVED', goals: 3, goalProgress: 73 },
  { id: 'nora-patel', name: 'Nora Patel', initials: 'NP', position: 'CS Director', department: 'Customer Success', manager: 'Executive team', status: 'Active', score: 4.8, trend: 10, lastReview: '12 Jul 2026', reviewStatus: 'APPROVED', goals: 3, goalProgress: 88 },
  { id: 'marco-santos', name: 'Marco Santos', initials: 'MS', position: 'Customer Success Manager', department: 'Customer Success', manager: 'Nora Patel', status: 'Active', score: 4.0, trend: 1, lastReview: '12 Jul 2026', reviewStatus: 'APPROVED', goals: 3, goalProgress: 58 },
  { id: 'hana-kim', name: 'Hana Kim', initials: 'HK', position: 'Implementation Lead', department: 'Customer Success', manager: 'Nora Patel', status: 'Active', score: 3.7, trend: -2, lastReview: '—', reviewStatus: 'SUBMITTED', goals: 3, goalProgress: 54 },
  { id: 'owen-price', name: 'Owen Price', initials: 'OP', position: 'Support Specialist', department: 'Customer Success', manager: 'Nora Patel', status: 'Active', score: 3.2, trend: -9, lastReview: '—', reviewStatus: 'DRAFT', goals: 2, goalProgress: 35 },
  { id: 'claire-davis', name: 'Claire Davis', initials: 'CD', position: 'People Operations Lead', department: 'Operations', manager: 'Executive team', status: 'Active', score: 4.5, trend: 7, lastReview: '12 Jul 2026', reviewStatus: 'APPROVED', goals: 3, goalProgress: 80 },
  { id: 'ibrahim-hassan', name: 'Ibrahim Hassan', initials: 'IH', position: 'Recruiting Partner', department: 'Operations', manager: 'Claire Davis', status: 'Active', score: 4.3, trend: 4, lastReview: '12 Jul 2026', reviewStatus: 'APPROVED', goals: 3, goalProgress: 72 },
  { id: 'tessa-wong', name: 'Tessa Wong', initials: 'TW', position: 'Finance Analyst', department: 'Operations', manager: 'Claire Davis', status: 'Active', score: 3.9, trend: 0, lastReview: '12 Jul 2026', reviewStatus: 'APPROVED', goals: 3, goalProgress: 64 },
  { id: 'mateo-silva', name: 'Mateo Silva', initials: 'MS', position: 'Workplace Coordinator', department: 'Operations', manager: 'Claire Davis', status: 'Inactive', score: 3.1, trend: -8, lastReview: '—', reviewStatus: 'DRAFT', goals: 1, goalProgress: 22 },
  { id: 'lena-adams', name: 'Lena Adams', initials: 'LA', position: 'QA Engineer', department: 'Engineering', manager: 'Leon Brooks', status: 'Active', score: 3.6, trend: -3, lastReview: '—', reviewStatus: 'SUBMITTED', goals: 3, goalProgress: 48 },
  { id: 'samir-shah', name: 'Samir Shah', initials: 'SS', position: 'Product Analyst', department: 'Product & Design', manager: 'Maya Chen', status: 'Active', score: 4.6, trend: 9, lastReview: '12 Jul 2026', reviewStatus: 'APPROVED', goals: 3, goalProgress: 86 }
];

export const reviews: Review[] = employees.slice(0, 12).map((employee, index) => ({
  id: `review-${employee.id}`,
  employeeId: employee.id,
  employee: employee.name,
  initials: employee.initials,
  department: employee.department,
  cycle: 'Q2 2026 Performance Review',
  reviewer: index % 3 === 0 ? 'Self-assessment' : 'Admin review',
  status: employee.reviewStatus,
  score: employee.reviewStatus === 'DRAFT' ? undefined : employee.score,
  due: index < 7 ? '12 Jul 2026' : '15 Jul 2026',
  type: index % 3 === 0 ? 'Self-assessment' : 'Manager review'
}));

export const departmentSummary = [
  { name: 'Product & Design', short: 'Product', score: 4.45, completion: 100, people: 4, color: '#1E40AF' },
  { name: 'Engineering', short: 'Engineering', score: 4.02, completion: 60, people: 6, color: '#3B82F6' },
  { name: 'Customer Success', short: 'Customer Success', score: 3.93, completion: 67, people: 4, color: '#D97706' },
  { name: 'Operations', short: 'Operations', score: 4.18, completion: 100, people: 4, color: '#0F766E' }
];

export const scoreTrend = [
  { period: 'Q1 25', score: 3.72 }, { period: 'Q2 25', score: 3.84 }, { period: 'Q3 25', score: 3.91 }, { period: 'Q4 25', score: 4.02 }, { period: 'Q1 26', score: 4.08 }, { period: 'Q2 26', score: 4.16 }
];

export const activity = [
  { action: 'Review approved', subject: 'Amara Okafor · Q2 review', time: '18 min ago', tone: 'blue' },
  { action: 'Goal updated', subject: 'Jonah Reyes · Customer research rollout', time: '42 min ago', tone: 'amber' },
  { action: 'Self-assessment submitted', subject: 'Sofia Kowalski · Q2 review', time: '1 hr ago', tone: 'teal' },
  { action: 'Employee added', subject: 'Lena Adams · Engineering', time: 'Yesterday', tone: 'slate' }
];
