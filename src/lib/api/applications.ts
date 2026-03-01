/**
 * Applications API Service
 */

import { apiRequest, ApiResponse } from './config';

export interface Application {
  id: number;
  job_id: number;
  user_id: number;
  cv_id?: number;
  cover_letter?: string;
  status: 'pending' | 'reviewing' | 'shortlisted' | 'rejected' | 'accepted';
  notes?: string;
  applied_at: string;
  reviewed_at?: string;
  updated_at?: string;
  job?: any;
  user?: any;
}

export interface ApplicationRequest {
  job_id: number;
  cv_id?: number;
  cover_letter?: string;
}

export interface ApplicationsResponse {
  applications: Application[];
  pagination: {
    page: number;
    per_page: number;
    total: number;
    pages: number;
  };
}

export const applicationsApi = {
  /**
   * Apply for a job
   */
  apply: async (data: ApplicationRequest): Promise<ApiResponse<{ application: Application }>> => {
    return apiRequest<{ application: Application }>('/applications', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Get user's applications
   */
  getApplications: async (filters: {
    page?: number;
    per_page?: number;
    status?: string;
    job_id?: number;
  } = {}): Promise<ApiResponse<ApplicationsResponse>> => {
    const params = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, String(value));
      }
    });

    return apiRequest<ApplicationsResponse>(`/applications?${params.toString()}`);
  },

  /**
   * Get application by ID
   */
  getApplicationById: async (id: number): Promise<ApiResponse<{ application: Application }>> => {
    return apiRequest<{ application: Application }>(`/applications/${id}`);
  },

  /**
   * Withdraw application
   */
  withdrawApplication: async (id: number): Promise<ApiResponse> => {
    return apiRequest(`/applications/${id}`, {
      method: 'DELETE',
    });
  },

  /**
   * Batch OCR multiple applications
   */
  batchOCR: async (applicationIds: number[]): Promise<ApiResponse<any>> => {
    return apiRequest('/applications/batch-ocr', {
      method: 'POST',
      body: JSON.stringify({ application_ids: applicationIds }),
    });
  },

  /**
   * Ask chatbot about multiple applications
   */
  askChatbotMultiple: async (
    applicationIds: number[],
    question: string,
    conversationHistory: any[] = [],
    jobId?: number
  ): Promise<ApiResponse<any>> => {
    return apiRequest('/applications/batch-chatbot/ask', {
      method: 'POST',
      body: JSON.stringify({
        application_ids: applicationIds,
        question,
        conversation_history: conversationHistory,
        job_id: jobId,
      }),
    });
  },
};









