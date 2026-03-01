/**
 * Employer API Service
 */

import { apiRequest, ApiResponse } from './config';

export interface EmployerProfile {
  id: number;
  user_id: number;
  full_name: string;
  gender: string;
  phone: string;
  company_name: string;
  tax_code: string;
  location: string[];
  consultation_needs: string[];
  is_verified: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  completed_at?: string;
}

export interface EmployerSetupData {
  fullName: string;
  gender: 'nam' | 'nu';
  phone: string;
  company: string;
  taxCode: string;
  location: string[];
  consultationNeeds?: string[];
}

export const employerApi = {
  /**
   * Setup employer profile
   */
  setup: async (data: EmployerSetupData): Promise<ApiResponse<{ employer: EmployerProfile }>> => {
    return apiRequest('/employer/setup', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Get employer profile
   */
  getProfile: async (): Promise<ApiResponse<{ employer: EmployerProfile }>> => {
    return apiRequest('/employer/profile');
  },

  /**
   * Update employer profile
   */
  updateProfile: async (data: Partial<EmployerSetupData>): Promise<ApiResponse<{ employer: EmployerProfile }>> => {
    return apiRequest('/employer/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  /**
   * Get employer's jobs
   */
  getMyJobs: async (filters: {
    page?: number;
    per_page?: number;
    status?: string;
    search?: string;
  } = {}): Promise<ApiResponse<any>> => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, String(value));
      }
    });
    return apiRequest(`/employer/jobs?${params.toString()}`);
  },

  /**
   * Create job
   */
  createJob: async (data: any): Promise<ApiResponse<any>> => {
    return apiRequest('/jobs', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Update job
   */
  updateJob: async (jobId: number, data: any): Promise<ApiResponse<any>> => {
    return apiRequest(`/employer/jobs/${jobId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  /**
   * Delete job
   */
  deleteJob: async (jobId: number): Promise<ApiResponse> => {
    return apiRequest(`/employer/jobs/${jobId}`, {
      method: 'DELETE',
    });
  },

  /**
   * Get job applications
   */
  getJobApplications: async (jobId: number, filters: {
    page?: number;
    per_page?: number;
    status?: string;
  } = {}): Promise<ApiResponse<any>> => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, String(value));
      }
    });
    return apiRequest(`/employer/jobs/${jobId}/applications?${params.toString()}`);
  },

  /**
   * Get all applications
   */
  getAllApplications: async (filters: {
    page?: number;
    per_page?: number;
    status?: string;
    job_id?: number;
    search?: string;
    date_from?: string;
    date_to?: string;
    sort_by?: string;
    sort_order?: string;
  } = {}): Promise<ApiResponse<any>> => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, String(value));
      }
    });
    return apiRequest(`/employer/applications?${params.toString()}`);
  },

  /**
   * Get application detail
   */
  getApplicationDetail: async (applicationId: number): Promise<ApiResponse<any>> => {
    return apiRequest(`/employer/applications/${applicationId}`);
  },

  /**
   * Get application CV
   */
  getApplicationCV: async (applicationId: number): Promise<ApiResponse<any>> => {
    return apiRequest(`/employer/applications/${applicationId}/cv`);
  },

  /**
   * Update application notes
   */
  updateApplicationNotes: async (applicationId: number, notes: string): Promise<ApiResponse> => {
    return apiRequest(`/employer/applications/${applicationId}/notes`, {
      method: 'PUT',
      body: JSON.stringify({ notes }),
    });
  },

  /**
   * Bulk actions on applications
   */
  bulkActionApplications: async (applicationIds: number[], action: string): Promise<ApiResponse> => {
    return apiRequest('/employer/applications/bulk-action', {
      method: 'POST',
      body: JSON.stringify({ application_ids: applicationIds, action }),
    });
  },

  /**
   * Get applications statistics
   */
  getApplicationsStats: async (): Promise<ApiResponse<any>> => {
    return apiRequest('/employer/applications/stats');
  },

  /**
   * Export applications to CSV
   */
  exportApplications: async (filters: {
    status?: string;
    job_id?: number;
  } = {}): Promise<Blob> => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, String(value));
      }
    });
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/employer/applications/export?${params.toString()}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
      },
    });
    if (!response.ok) {
      throw new Error('Failed to export applications');
    }
    return response.blob();
  },

  /**
   * Ask chatbot about application
   */
  askAboutApplication: async (applicationId: number, question: string, conversationHistory: any[] = []): Promise<ApiResponse<any>> => {
    return apiRequest(`/employer/applications/${applicationId}/chatbot`, {
      method: 'POST',
      body: JSON.stringify({ question, conversation_history: conversationHistory }),
    });
  },

  /**
   * Update application status
   */
  updateApplicationStatus: async (applicationId: number, status: string, notes?: string): Promise<ApiResponse> => {
    return apiRequest(`/employer/applications/${applicationId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status, notes }),
    });
  },

  /**
   * Get dashboard stats
   */
  getDashboardStats: async (): Promise<ApiResponse<any>> => {
    return apiRequest('/employer/dashboard/stats');
  },

  /**
   * Duplicate job
   */
  duplicateJob: async (jobId: number): Promise<ApiResponse<any>> => {
    return apiRequest(`/employer/jobs/${jobId}/duplicate`, {
      method: 'POST',
    });
  },

  /**
   * Pause job (unpublish)
   */
  pauseJob: async (jobId: number): Promise<ApiResponse> => {
    return apiRequest(`/employer/jobs/${jobId}/pause`, {
      method: 'POST',
    });
  },

  /**
   * Resume job (publish)
   */
  resumeJob: async (jobId: number): Promise<ApiResponse> => {
    return apiRequest(`/employer/jobs/${jobId}/resume`, {
      method: 'POST',
    });
  },

  /**
   * Bulk actions on jobs
   */
  bulkActionJobs: async (jobIds: number[], action: string): Promise<ApiResponse> => {
    return apiRequest('/employer/jobs/bulk-action', {
      method: 'POST',
      body: JSON.stringify({ job_ids: jobIds, action }),
    });
  },
};


