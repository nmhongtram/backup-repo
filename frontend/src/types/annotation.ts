import type { ConfidenceLevel } from './grading';

export interface Annotation {
  id: string;
  submissionId: string;
  type: 'highlight' | 'circle' | 'arrow' | 'text' | 'underline';
  x: number;
  y: number;
  width?: number;
  height?: number;
  color: string;
  content?: string;
  pageNumber: number;
  createdBy: 'ai' | 'teacher';
  createdAt: string;
}

export interface CreateAnnotationRequest {
  submissionId: string;
  type: Annotation['type'];
  x: number;
  y: number;
  width?: number;
  height?: number;
  color?: string;
  content?: string;
  pageNumber?: number;
}

export interface AnnotationTool {
  type: Annotation['type'];
  color: string;
  icon: string;
  label: string;
}

export type { ConfidenceLevel };
