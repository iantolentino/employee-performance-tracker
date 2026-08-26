export const REVIEW_STATES = ['DRAFT', 'SUBMITTED', 'APPROVED', 'REVISION_REQUESTED'] as const;
export type ReviewState = (typeof REVIEW_STATES)[number];

const transitions: Record<ReviewState, readonly ReviewState[]> = {
  DRAFT: ['SUBMITTED'],
  SUBMITTED: ['APPROVED', 'REVISION_REQUESTED'],
  REVISION_REQUESTED: ['SUBMITTED'],
  APPROVED: []
};

export function canTransition(from: string, to: string) {
  return (transitions[from as ReviewState] ?? []).includes(to as ReviewState);
}

export function weightedScore(criteria: Array<{ id: string; weight: number }>, scores: Array<{ criteriaId: string; score: number }>) {
  const scored = criteria
    .map((criterion) => ({ weight: Number(criterion.weight), score: scores.find((item) => item.criteriaId === criterion.id)?.score }))
    .filter((item): item is { weight: number; score: number } => item.score !== undefined && Number.isFinite(item.score) && item.weight > 0);
  if (!scored.length) return null;
  const denominator = scored.reduce((sum, item) => sum + item.weight, 0);
  return Math.round((scored.reduce((sum, item) => sum + item.score * item.weight, 0) / denominator) * 100) / 100;
}

export function validateScore(value: unknown) {
  const score = Number(value);
  if (!Number.isFinite(score) || score < 0 || score > 5) throw new Error('Score must be between 0 and 5.');
  return score;
}

export function gradeForScore(score: number, scale: Array<{ minScore: number; maxScore: number; label: string }>) {
  return scale.find((band) => score >= band.minScore && score <= band.maxScore)?.label ?? null;
}
