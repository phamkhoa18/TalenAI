/**
 * Jobs API Service
 */

import { apiRequest, ApiResponse } from './config';

export interface Job {
  id: number;
  company_id: number;
  employer_id: number;
  title: string;
  slug: string;
  description: string;
  full_description?: string;
  job_type: string;
  experience_level?: string;
  experience_years?: string;
  salary_min?: number;
  salary_max?: number;
  salary_type?: string;
  salary_display?: string;
  location?: string;
  city?: string;
  province?: string;
  district?: string;
  address?: string;
  is_remote: boolean;
  requirements?: string[];
  responsibilities?: string[];
  benefits?: string[];
  status: string;
  is_urgent: boolean;
  is_featured: boolean;
  is_active: boolean;
  views_count: number;
  applications_count: number;
  saved_count: number;
  posted_at?: string;
  expires_at?: string;
  created_at?: string;
  updated_at?: string;
  company?: any;
  is_saved?: boolean;
}

export interface JobFilters {
  page?: number;
  per_page?: number;
  search?: string;
  location?: string;
  job_type?: string;
  experience?: string;
  salary_min?: number;
  salary_max?: number;
  category_id?: number;
  company_id?: number;
  is_remote?: boolean;
  is_urgent?: boolean;
  is_featured?: boolean;
  sort_by?: string;
  order?: 'asc' | 'desc';
}

export interface JobsResponse {
  jobs: Job[];
  pagination: {
    page: number;
    per_page: number;
    total: number;
    pages: number;
  };
}

export const jobsApi = {
  /**
   * Get list of jobs with filters
   */
  getJobs: async (filters: JobFilters = {}): Promise<ApiResponse<JobsResponse>> => {
    const params = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, String(value));
      }
    });

    return apiRequest<JobsResponse>(`/jobs?${params.toString()}`);
  },

  /**
   * Get job by ID
   */
  getJobById: async (id: number): Promise<ApiResponse<{ job: Job }>> => {
    return apiRequest<{ job: Job }>(`/jobs/${id}`);
  },

  /**
   * Get job by slug
   */
  getJobBySlug: async (slug: string): Promise<ApiResponse<Job>> => {
    // Encode slug to handle special characters
    const encodedSlug = encodeURIComponent(slug);
    const endpoint = `/jobs/slug/${encodedSlug}`;
    console.log('[API] getJobBySlug - Original slug:', slug);
    console.log('[API] getJobBySlug - Encoded slug:', encodedSlug);
    console.log('[API] getJobBySlug - Full URL:', endpoint);
    console.log('[API] getJobBySlug - API_BASE_URL:', process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api');
    
    try {
      const response = await apiRequest<Job>(endpoint);
      console.log('[API] getJobBySlug - Response received:', response);
      return response;
    } catch (error) {
      console.error('[API] getJobBySlug - Error:', error);
      throw error;
    }
  },

  /**
   * Get featured jobs
   */
  getFeaturedJobs: async (limit: number = 10): Promise<ApiResponse<{ jobs: Job[] }>> => {
    return apiRequest<{ jobs: Job[] }>(`/jobs/featured?limit=${limit}`);
  },

  /**
   * Get urgent jobs
   */
  getUrgentJobs: async (limit: number = 10): Promise<ApiResponse<{ jobs: Job[] }>> => {
    return apiRequest<{ jobs: Job[] }>(`/jobs/urgent?limit=${limit}`);
  },

  /**
   * Save/Bookmark a job
   */
  saveJob: async (jobId: number): Promise<ApiResponse> => {
    return apiRequest(`/jobs/${jobId}/save`, {
      method: 'POST',
    });
  },

  /**
   * Unsave a job
   */
  unsaveJob: async (jobId: number): Promise<ApiResponse> => {
    return apiRequest(`/jobs/${jobId}/unsave`, {
      method: 'POST',
    });
  },
};







