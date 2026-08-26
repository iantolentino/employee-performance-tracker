import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';
import { audit } from '@/lib/audit';
import { gradeForScore, validateScore, weightedScore } from '@/lib/performance';

const includeReview = { employee: { include: { department: true } }, cycle: { include: { template: { include: { criteria: true } } } }, reviewer: true, scores: { include: { criteria: true } }, comments: { include: { author: true }, orderBy: { createdAt: 'asc' as const } } };

export async function GET() {
  const user = await getSessionUser(); if (!user) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  const reviews = await prisma.review.findMany({ where: { deletedAt: null, ...(user.role === 'EMPLOYEE' ? { employee: { userId: user.id } } : {}) }, include: includeReview, orderBy: { createdAt: 'desc' } });
  return NextResponse.json(reviews);
}

export async function POST(request: Request) {
  const user = await getSessionUser(); if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  try {
    const body = await request.json(); const cycle = await prisma.reviewCycle.findUnique({ where: { id: String(body.cycleId) }, include: { template: { include: { criteria: true } } } }); if (!cycle || cycle.deletedAt) throw new Error('Review cycle not found.');
    const scores = Array.isArray(body.scores) ? body.scores.map((item: { criteriaId: string; score: unknown; comment?: string }) => ({ criteriaId: item.criteriaId, score: validateScore(item.score), comment: item.comment ?? null })) : [];
    const overallScore = weightedScore(cycle.template?.criteria ?? [], scores); const gradingScale = await prisma.gradingScale.findMany({ orderBy: { sortOrder: 'asc' } }); const review = await prisma.review.create({ data: { employeeId: String(body.employeeId), cycleId: cycle.id, reviewerId: user.id, reviewerType: String(body.reviewerType ?? 'ADMIN'), status: 'DRAFT', overallScore, overallGrade: overallScore === null ? null : gradeForScore(overallScore, gradingScale), scores: { create: scores } }, include: includeReview });
    await prisma.reviewHistory.create({ data: { reviewId: review.id, version: 1, status: review.status, overallScore: review.overallScore, overallGrade: review.overallGrade, snapshot: JSON.stringify(review), actorId: user.id } }); await audit(user.id, 'CREATE', 'REVIEW', review.id, undefined, review); return NextResponse.json(review, { status: 201 });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : 'Unable to create review.' }, { status: 400 }); }
}
