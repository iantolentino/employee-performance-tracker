import assert from 'node:assert/strict';
import test from 'node:test';
import { canTransition, gradeForScore, validateScore, weightedScore } from '../src/lib/performance';

test('weighted scores use only scored criteria and normalize their weights', () => {
  const criteria = [{ id: 'impact', weight: 0.6 }, { id: 'craft', weight: 0.4 }, { id: 'ignored', weight: 0 }];
  assert.equal(weightedScore(criteria, [{ criteriaId: 'impact', score: 5 }, { criteriaId: 'craft', score: 3 }]), 4.2);
  assert.equal(weightedScore(criteria, [{ criteriaId: 'impact', score: 5 }]), 5);
  assert.equal(weightedScore(criteria, [{ criteriaId: 'ignored', score: 5 }]), null);
});

test('review lifecycle blocks illegal transitions', () => {
  assert.equal(canTransition('DRAFT', 'SUBMITTED'), true);
  assert.equal(canTransition('SUBMITTED', 'APPROVED'), true);
  assert.equal(canTransition('APPROVED', 'DRAFT'), false);
  assert.equal(canTransition('DRAFT', 'APPROVED'), false);
  assert.equal(canTransition('REVISION_REQUESTED', 'SUBMITTED'), true);
});

test('scores and grading bands validate boundaries', () => {
  assert.equal(validateScore(0), 0);
  assert.equal(validateScore(5), 5);
  assert.throws(() => validateScore(-0.1));
  assert.throws(() => validateScore(5.1));
  assert.equal(gradeForScore(4.5, [{ label: 'Exceptional', minScore: 4.5, maxScore: 5 }]), 'Exceptional');
});
