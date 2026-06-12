import apiClient from './apiClient';
import type { Submission, SubmissionStatusSnapshot, UploadSubmissionRequest, SubmissionWithGrade } from '@/types';

const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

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

  async getStatus(id: string): Promise<SubmissionStatusSnapshot> {
    const response = await apiClient.get<SubmissionStatusSnapshot>(`/submissions/${id}/status`);
    return response.data;
  },

  watchStatus(id: string, onStatus: (snapshot: SubmissionStatusSnapshot) => void): () => void {
    const token = localStorage.getItem('accessToken') || '';
    const source = new EventSource(`${API_BASE_URL}/submissions/${id}/events?accessToken=${encodeURIComponent(token)}`);
    const handler = (event: MessageEvent<string>) => {
      onStatus(JSON.parse(event.data) as SubmissionStatusSnapshot);
    };
    source.addEventListener('submission-status', handler as EventListener);
    return () => {
      source.removeEventListener('submission-status', handler as EventListener);
      source.close();
    };
  },
};
