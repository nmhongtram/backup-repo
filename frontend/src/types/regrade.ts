export type RegradeStatus = 'pending' | 'reviewing' | 'approved' | 'rejected';
export type RegradeReason = 'calculation_error' | 'missed_criteria' | 'unclear_rubric' | 'other';

export interface RegradeRequest {
  id: string;
  submissionId: string;
  studentId: string;
  studentName: string;
  examId: string;
  examTitle: string;
  originalScore: number;
  requestedScore: number;
  reason: RegradeReason;
  description: string;
  status: RegradeStatus;
  teacherNote?: string;
  newScore?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRegradeRequest {
  submissionId: string;
  requestedScore: number;
  reason: RegradeReason;
  description: string;
}

export interface UpdateRegradeRequest {
  status?: RegradeStatus;
  teacherNote?: string;
  newScore?: number;
}
