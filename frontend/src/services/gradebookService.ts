import apiClient from './apiClient';
import type { GradebookEntry, GradebookSummary, StudentGradebook } from '@/types';

export const gradebookService = {
  async getExamSummary(examId: string): Promise<GradebookSummary> {
    const response = await apiClient.get<GradebookSummary>(`/gradebook/exam/${examId}/summary`);
    return response.data;
  },

  async getStudentGrades(studentId: string): Promise<StudentGradebook> {
    const response = await apiClient.get<StudentGradebook>(`/gradebook/student/${studentId}`);
    return response.data;
  },

  async getMyGrades(): Promise<StudentGradebook> {
    const response = await apiClient.get<StudentGradebook>('/gradebook/student/me');
    return response.data;
  },

  async getExamEntries(examId: string): Promise<GradebookEntry[]> {
    const response = await apiClient.get<GradebookEntry[]>(`/gradebook/exam/${examId}`);
    return response.data;
  },

  async exportExamGrades(examId: string, format: 'csv' | 'excel'): Promise<Blob> {
    const response = await apiClient.get(`/gradebook/exam/${examId}/export`, {
      params: { format },
      responseType: 'blob',
    });
    return response.data;
  },
};
