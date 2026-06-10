import apiClient from './apiClient';
import type { Rubric, CreateRubricRequest, ParsedRubric } from '@/types';

export const rubricService = {
  async getAll(): Promise<Rubric[]> {
    const response = await apiClient.get<Rubric[]>('/rubrics');
    return response.data;
  },

  async getById(id: string): Promise<Rubric> {
    const response = await apiClient.get<Rubric>(`/rubrics/${id}`);
    return response.data;
  },

  async create(data: CreateRubricRequest): Promise<Rubric> {
    const response = await apiClient.post<Rubric>('/rubrics', data);
    return response.data;
  },

  async update(id: string, data: Partial<CreateRubricRequest>): Promise<Rubric> {
    const response = await apiClient.put<Rubric>(`/rubrics/${id}`, data);
    return response.data;
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/rubrics/${id}`);
  },

  async parseFromText(text: string): Promise<ParsedRubric> {
    const response = await apiClient.post<ParsedRubric>('/rubrics/parse', { text });
    return response.data;
  },

  async parseFromImage(file: File): Promise<ParsedRubric> {
    const formData = new FormData();
    formData.append('image', file);
    const response = await apiClient.post<ParsedRubric>('/rubrics/parse-image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },
};
