export type ConfidenceLevel = 'high' | 'medium' | 'low';

export interface GradingScore {
  criteriaId: string;
  score: number;
  maxScore?: number;
  finalScore?: number;
  confidence?: string;
  feedback?: string;
}

export interface GradingAnnotation {
  id: string;
  criteriaId: string;
  type: 'highlight' | 'circle' | 'arrow' | 'text';
  x: number;
  y: number;
  width?: number;
  height?: number;
  color: string;
  content?: string;
  pageNumber?: number;
}

export interface Grading {
  id: string;
  submissionId: string;
  totalScore: number;
  maxScore: number;
  scores: GradingScore[];
  annotations: GradingAnnotation[];
  overallFeedback?: string;
  confidence: ConfidenceLevel;
  status: 'ai_generated' | 'teacher_reviewed' | 'teacher_approved' | 'needs_review' | 'final';
  teacherId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateGradingRequest {
  submissionId: string;
  scores: GradingScore[];
  overallFeedback?: string;
}

export interface UpdateGradingRequest extends Partial<CreateGradingRequest> {
  status?: 'ai_generated' | 'teacher_reviewed' | 'teacher_approved' | 'needs_review' | 'final';
}
