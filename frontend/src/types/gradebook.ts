import { Grading } from './grading';

export interface GradebookEntry {
  id: string;
  studentId: string;
  studentName: string;
  examId: string;
  examTitle: string;
  score: number;
  maxScore: number;
  percentage: number;
  letterGrade: string;
  grading?: Grading;
  createdAt: string;
}

export interface GradebookSummary {
  examId: string;
  examTitle: string;
  totalStudents: number;
  avgScore: number;
  highestScore: number;
  lowestScore: number;
  passRate: number;
  gradeDistribution: Record<string, number>;
}

export interface StudentGradebook {
  studentId: string;
  studentName: string;
  entries: GradebookEntry[];
  overallAverage: number;
  totalExams: number;
}
