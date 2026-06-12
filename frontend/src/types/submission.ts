export interface Submission {
  id: string;
  examId: string;
  studentId: string;
  studentName: string;
  images: string[];
  status: 'pending' | 'processing' | 'queued' | 'graded' | 'rejected' | 'needs_review' | 'hold' | 'failed';
  ocrText?: string;
  confidence?: number;
  reviewDecision?: string | null;
  processing?: {
    queueState?: string | null;
    stage?: string | null;
    attempts?: number;
    lastError?: string | null;
    updatedAt?: string;
  } | null;
  createdAt: string;
  updatedAt?: string;
}

export interface UploadSubmissionRequest {
  examId: string;
  studentId: string;
  images: File[];
}

export interface SubmissionWithGrade extends Submission {
  gradeId?: string;
}

export interface SubmissionStatusSnapshot {
  submissionId: string;
  status: Submission['status'];
  reviewDecision?: string | null;
  queueState?: string | null;
  stage?: string | null;
  attempts?: number;
  jobId?: string | null;
  lastError?: string | null;
  updatedAt?: string;
  ocrConfidence?: number;
  gradingStatus?: string | null;
  gradingConfidence?: string | number | null;
  gradingId?: string | null;
}
