import apiClient from './apiClient';
import type { Class, CreateClassRequest, StudentInClass } from '@/types';

export const classService = {
  async getAll(): Promise<Class[]> {
    const response = await apiClient.get<Class[]>('/classes');
    return response.data;
  },

  async getById(id: string): Promise<Class> {
    const response = await apiClient.get<Class>(`/classes/${id}`);
    return response.data;
  },

  async create(data: CreateClassRequest): Promise<Class> {
    const response = await apiClient.post<Class>('/classes', data);
    return response.data;
  },

  async update(id: string, data: Partial<CreateClassRequest>): Promise<Class> {
    const response = await apiClient.put<Class>(`/classes/${id}`, data);
    return response.data;
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/classes/${id}`);
  },

  async getStudents(classId: string): Promise<StudentInClass[]> {
    const response = await apiClient.get<StudentInClass[]>(`/classes/${classId}/students`);
    return response.data;
  },

  async addStudent(classId: string, payload: { studentId?: string; name?: string; email?: string; student_code?: string }): Promise<void> {
    await apiClient.post(`/classes/${classId}/students`, payload);
  },

  async removeStudent(classId: string, studentId: string): Promise<void> {
    await apiClient.delete(`/classes/${classId}/students/${studentId}`);
  },
};
