import apiClient from './apiClient';
import type { Submission, UploadSubmissionRequest, SubmissionWithGrade } from '@/types';

export const submissionService = {
  async getAll(examId?: string): Promise<Submission[]> {
    const response = await apiClient.get<Submission[]>('/submissions', {
      params: examId ? { examId } : undefined,
    });
    return response.data;
  },

  async getById(id: string): Promise<SubmissionWithGrade> {
    const response = await apiClient.get<SubmissionWithGrade>(`/submissions/${id}`);
    return response.data;
  },

  async upload(data: UploadSubmissionRequest): Promise<Submission> {
    const formData = new FormData();
    formData.append('examId', data.examId);
    formData.append('studentId', data.studentId);
    data.images.forEach((image) => formData.append('images', image));
    const response = await apiClient.post<Submission>('/submissions/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/submissions/${id}`);
  },

  async updateStatus(id: string, status: Submission['status']): Promise<Submission> {
    const response = await apiClient.patch<Submission>(`/submissions/${id}/status`, { status });
    return response.data;
  },

  async getOCRText(id: string): Promise<{ text: string; confidence: number }> {
    const response = await apiClient.get<{ text: string; confidence: number }>(`/submissions/${id}/ocr`);
    return response.data;
  },
};
