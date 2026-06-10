import { ConfidenceLevel } from './grading';

export interface RubricCriteria {
  id: string;
  order: number;
  content: string;
  maxScore: number;
  levels: RubricLevel[];
}

export interface RubricLevel {
  score: number;
  description: string;
}

export interface Rubric {
  id: string;
  title: string;
  subject: string;
  grade: number;
  criteria: RubricCriteria[];
  totalScore: number;
  createdAt: string;
}

export interface CreateRubricRequest {
  title: string;
  subject: string;
  grade: number;
  criteria: Omit<RubricCriteria, 'id'>[];
}

export interface ParsedRubric {
  criteria: RubricCriteria[];
  confidence: ConfidenceLevel;
  rawText: string;
}
