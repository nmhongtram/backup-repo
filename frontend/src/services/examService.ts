import apiClient from './apiClient';
import type { Exam, CreateExamRequest, ExamDetail } from '@/types';

export const examService = {
  async getAll(): Promise<Exam[]> {
    const response = await apiClient.get<Exam[]>('/exams');
    return response.data;
  },

  async getById(id: string): Promise<ExamDetail> {
    const response = await apiClient.get<ExamDetail>(`/exams/${id}`);
    return response.data;
  },

  async getByClass(classId: string): Promise<Exam[]> {
    const response = await apiClient.get<Exam[]>(`/exams`, { params: { classId } });
    return response.data;
  },

  async create(data: CreateExamRequest): Promise<Exam> {
    const response = await apiClient.post<Exam>('/exams', data);
    return response.data;
  },

  async update(id: string, data: Partial<CreateExamRequest>): Promise<Exam> {
    const response = await apiClient.put<Exam>(`/exams/${id}`, data);
    return response.data;
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/exams/${id}`);
  },

  async updateStatus(id: string, status: Exam['status']): Promise<Exam> {
    const response = await apiClient.patch<Exam>(`/exams/${id}/status`, { status });
    return response.data;
  },
};
