/**
 * Users API Service
 */

import { apiRequest, ApiResponse } from './config';

export interface UserProfile {
  id: number;
  user_id: number;
  date_of_birth?: string;
  gender?: string;
  address?: string;
  city?: string;
  province?: string;
  current_position?: string;
  current_company?: string;
  years_of_experience?: number;
  expected_salary?: string;
  job_type_preference?: string;
  bio?: string;
  linkedin_url?: string;
  github_url?: string;
  portfolio_url?: string;
  created_at?: string;
  updated_at?: string;
}

export interface User {
  id: number;
  full_name: string;
  email: string;
  phone?: string;
  avatar?: string;
  role: 'user' | 'recruiter' | 'admin';
  is_active: boolean;
  is_verified: boolean;
  profile?: UserProfile;
  created_at?: string;
}

export interface UpdateProfileRequest {
  full_name?: string;
  phone?: string;
  avatar?: string;
  date_of_birth?: string;
  gender?: string;
  address?: string;
  city?: string;
  province?: string;
  current_position?: string;
  current_company?: string;
  years_of_experience?: number;
  expected_salary?: string;
  job_type_preference?: string;
  bio?: string;
  linkedin_url?: string;
  github_url?: string;
  portfolio_url?: string;
  skill_ids?: number[];
}

export const usersApi = {
  /**
   * Get current user profile
   */
  getProfile: async (): Promise<ApiResponse<{ user: User }>> => {
    return apiRequest<{ user: User }>('/users/profile');
  },

  /**
   * Update user profile
   */
  updateProfile: async (data: UpdateProfileRequest): Promise<ApiResponse<{ user: User }>> => {
    return apiRequest<{ user: User }>('/users/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  /**
   * Get saved jobs
   */
  getSavedJobs: async (): Promise<ApiResponse<{ jobs: any[] }>> => {
    return apiRequest<{ jobs: any[] }>('/users/saved-jobs');
  },
};












