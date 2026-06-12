export interface Exam {
  id: string;
  title: string;
  classId: string;
  rubricId: string;
  maxScore: number;
  duration: number;
  status: 'draft' | 'active' | 'completed' | 'published';
  submissionCount: number;
  createdAt: string;
}

export interface CreateExamRequest {
  title: string;
  classId: string;
  rubricId: string;
  maxScore: number;
  duration: number;
}

export interface ExamDetail extends Exam {
  rubric: import('./rubric').Rubric;
}
