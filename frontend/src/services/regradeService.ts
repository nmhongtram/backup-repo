import apiClient from './apiClient';
import type { RegradeRequest, CreateRegradeRequest, UpdateRegradeRequest } from '@/types';

export const regradeService = {
  async getAll(status?: string): Promise<RegradeRequest[]> {
    const response = await apiClient.get<RegradeRequest[]>('/regrades', {
      params: status ? { status } : undefined,
    });
    return response.data;
  },

  async getById(id: string): Promise<RegradeRequest> {
    const response = await apiClient.get<RegradeRequest>(`/regrades/${id}`);
    return response.data;
  },

  async create(data: CreateRegradeRequest): Promise<RegradeRequest> {
    const response = await apiClient.post<RegradeRequest>('/regrades', data);
    return response.data;
  },

  async update(id: string, data: UpdateRegradeRequest): Promise<RegradeRequest> {
    const response = await apiClient.put<RegradeRequest>(`/regrades/${id}`, data);
    return response.data;
  },

  async approve(id: string, newScore: number, teacherNote?: string): Promise<RegradeRequest> {
    const response = await apiClient.post<RegradeRequest>(`/regrades/${id}/approve`, {
      newScore,
      teacherNote,
    });
    return response.data;
  },

  async reject(id: string, teacherNote: string): Promise<RegradeRequest> {
    const response = await apiClient.post<RegradeRequest>(`/regrades/${id}/reject`, { teacherNote });
    return response.data;
  },
};
