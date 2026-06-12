import apiClient from './apiClient';
import type { Grading, CreateGradingRequest, UpdateGradingRequest } from '@/types';

export interface RegradeJobResponse {
  jobId: string;
  submissionId: string;
  status: string;
}

export const gradingService = {
  async getById(id: string): Promise<Grading> {
    const response = await apiClient.get<Grading>(`/gradings/${id}`);
    return response.data;
  },

  async getBySubmission(submissionId: string): Promise<Grading> {
    const response = await apiClient.get<Grading>('/gradings', { params: { submissionId } });
    return response.data;
  },

  async create(data: CreateGradingRequest): Promise<Grading> {
    const response = await apiClient.post<Grading>('/gradings', data);
    return response.data;
  },

  async update(id: string, data: UpdateGradingRequest): Promise<Grading> {
    const response = await apiClient.put<Grading>(`/gradings/${id}`, data);
    return response.data;
  },

  async finalize(id: string): Promise<Grading> {
    const response = await apiClient.post<Grading>(`/gradings/${id}/finalize`);
    return response.data;
  },

  async requestAIRegrade(submissionId: string): Promise<RegradeJobResponse> {
    const response = await apiClient.post<RegradeJobResponse>(`/gradings/ai-regrade`, { submissionId });
    return response.data;
  },
};
