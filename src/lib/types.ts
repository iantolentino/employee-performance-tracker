export type Role = 'ADMIN' | 'EMPLOYEE';
export type ReviewStatus = 'APPROVED' | 'SUBMITTED' | 'DRAFT' | 'REVISION_REQUESTED';

export type Employee = {
  id: string; name: string; initials: string; position: string; department: string; manager: string; status: 'Active' | 'Inactive'; score: number; trend: number; lastReview: string; reviewStatus: ReviewStatus; goals: number; goalProgress: number;
};

export type Review = {
  id: string; employeeId: string; employee: string; initials: string; department: string; cycle: string; reviewer: string; status: ReviewStatus; score?: number; due: string; type: 'Manager review' | 'Self-assessment' | 'Peer review';
};
