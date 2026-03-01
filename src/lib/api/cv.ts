/**
 * CV API Service
 */

import { apiRequest, ApiResponse } from './config';

export interface CV {
  id: number;
  user_id: number;
  title: string;
  template: string;
  cv_data: any;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateCVRequest {
  title: string;
  template?: string;
  cv_data: any;
  is_default?: boolean;
}

export interface UpdateCVRequest {
  title?: string;
  template?: string;
  cv_data?: any;
  is_default?: boolean;
}

export interface CVsResponse {
  cvs: CV[];
}

export const cvApi = {
  /**
   * Get user's CVs
   */
  getCVs: async (): Promise<ApiResponse<CVsResponse>> => {
    return apiRequest<CVsResponse>('/cv');
  },

  /**
   * Get CV by ID
   */
  getCV: async (cvId: number): Promise<ApiResponse<CV>> => {
    return apiRequest<CV>(`/cv/${cvId}`);
  },

  /**
   * Get default CV
   */
  getDefaultCV: async (): Promise<ApiResponse<CV>> => {
    return apiRequest<CV>('/cv/default');
  },

  /**
   * Create CV
   */
  createCV: async (data: CreateCVRequest): Promise<ApiResponse<CV>> => {
    return apiRequest<CV>('/cv', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Update CV
   */
  updateCV: async (cvId: number, data: UpdateCVRequest): Promise<ApiResponse<CV>> => {
    return apiRequest<CV>(`/cv/${cvId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  /**
   * Delete CV
   */
  deleteCV: async (cvId: number): Promise<ApiResponse> => {
    return apiRequest(`/cv/${cvId}`, {
      method: 'DELETE',
    });
  },

  /**
   * Duplicate CV
   */
  duplicateCV: async (cvId: number): Promise<ApiResponse<CV>> => {
    return apiRequest<CV>(`/cv/${cvId}/duplicate`, {
      method: 'POST',
    });
  },
};

