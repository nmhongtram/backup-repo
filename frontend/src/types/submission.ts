export interface Submission {
  id: string;
  examId: string;
  studentId: string;
  studentName: string;
  images: string[];
  status: 'pending' | 'processing' | 'graded' | 'rejected';
  ocrText?: string;
  confidence?: number;
  createdAt: string;
}

export interface UploadSubmissionRequest {
  examId: string;
  studentId: string;
  images: File[];
}

export interface SubmissionWithGrade extends Submission {
  gradeId?: string;
}
