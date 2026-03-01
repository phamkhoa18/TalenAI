/**
 * Admin API Service
 */

import { apiRequest, ApiResponse } from './config';

export interface DashboardStats {
  users: {
    total: number;
    active: number;
    verified: number;
    recruiters: number;
    admins: number;
    new_this_week: number;
  };
  companies: {
    total: number;
    active: number;
    verified: number;
    featured: number;
    new_this_week: number;
  };
  jobs: {
    total: number;
    published: number;
    draft: number;
    expired: number;
    featured: number;
    new_this_week: number;
  };
  applications: {
    total: number;
    pending: number;
    accepted: number;
  };
}

export const adminApi = {
  /**
   * Get dashboard statistics
   */
  getDashboardStats: async (): Promise<ApiResponse<{ data: DashboardStats }>> => {
    return apiRequest<{ data: DashboardStats }>('/admin/dashboard/stats');
  },

  /**
   * Get all users (admin only)
   */
  getUsers: async (filters: {
    page?: number;
    per_page?: number;
    search?: string;
    role?: string;
    is_active?: boolean;
    is_verified?: boolean;
  } = {}): Promise<ApiResponse<any>> => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, String(value));
      }
    });
    return apiRequest(`/admin/users?${params.toString()}`);
  },

  /**
   * Block user
   */
  blockUser: async (userId: number): Promise<ApiResponse> => {
    return apiRequest(`/admin/users/${userId}/block`, {
      method: 'POST',
    });
  },

  /**
   * Unblock user
   */
  unblockUser: async (userId: number): Promise<ApiResponse> => {
    return apiRequest(`/admin/users/${userId}/unblock`, {
      method: 'POST',
    });
  },

  /**
   * Change user role
   */
  changeUserRole: async (userId: number, role: string): Promise<ApiResponse> => {
    return apiRequest(`/admin/users/${userId}/role`, {
      method: 'PUT',
      body: JSON.stringify({ role }),
    });
  },

  /**
   * Get all companies (admin only)
   */
  getCompanies: async (filters: {
    page?: number;
    per_page?: number;
    search?: string;
    is_verified?: boolean;
    is_featured?: boolean;
  } = {}): Promise<ApiResponse<any>> => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, String(value));
      }
    });
    return apiRequest(`/admin/companies?${params.toString()}`);
  },

  /**
   * Verify company
   */
  verifyCompany: async (companyId: number): Promise<ApiResponse> => {
    return apiRequest(`/admin/companies/${companyId}/verify`, {
      method: 'POST',
    });
  },

  /**
   * Unverify company
   */
  unverifyCompany: async (companyId: number): Promise<ApiResponse> => {
    return apiRequest(`/admin/companies/${companyId}/unverify`, {
      method: 'POST',
    });
  },

  /**
   * Feature/unfeature company
   */
  featureCompany: async (companyId: number, featured: boolean): Promise<ApiResponse> => {
    return apiRequest(`/admin/companies/${companyId}/feature`, {
      method: 'POST',
      body: JSON.stringify({ featured }),
    });
  },

  /**
   * Get all jobs (admin only)
   */
  getJobs: async (filters: {
    page?: number;
    per_page?: number;
    search?: string;
    status?: string;
    is_featured?: boolean;
  } = {}): Promise<ApiResponse<any>> => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, String(value));
      }
    });
    return apiRequest(`/admin/jobs?${params.toString()}`);
  },

  /**
   * Publish job
   */
  publishJob: async (jobId: number): Promise<ApiResponse> => {
    return apiRequest(`/admin/jobs/${jobId}/publish`, {
      method: 'POST',
    });
  },

  /**
   * Unpublish job
   */
  unpublishJob: async (jobId: number): Promise<ApiResponse> => {
    return apiRequest(`/admin/jobs/${jobId}/unpublish`, {
      method: 'POST',
    });
  },

  /**
   * Feature/unfeature job
   */
  featureJob: async (jobId: number, featured: boolean): Promise<ApiResponse> => {
    return apiRequest(`/admin/jobs/${jobId}/feature`, {
      method: 'POST',
      body: JSON.stringify({ featured }),
    });
  },

  /**
   * Get all applications (admin only)
   */
  getApplications: async (filters: {
    page?: number;
    per_page?: number;
    status?: string;
    job_id?: number;
  } = {}): Promise<ApiResponse<any>> => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, String(value));
      }
    });
    return apiRequest(`/admin/applications?${params.toString()}`);
  },

  /**
   * Update application status
   */
  updateApplication: async (applicationId: number, data: {
    status?: string;
  }): Promise<ApiResponse> => {
    return apiRequest(`/admin/applications/${applicationId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  /**
   * Get all categories (admin only)
   */
  getCategories: async (): Promise<ApiResponse<any>> => {
    return apiRequest('/admin/categories');
  },

  /**
   * Create category
   */
  createCategory: async (data: {
    name: string;
    description?: string;
    icon?: string;
    parent_id?: number;
    sort_order?: number;
    is_active?: boolean;
  }): Promise<ApiResponse<any>> => {
    return apiRequest('/admin/categories', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Update category
   */
  updateCategory: async (categoryId: number, data: {
    name?: string;
    description?: string;
    icon?: string;
    parent_id?: number;
    sort_order?: number;
    is_active?: boolean;
  }): Promise<ApiResponse<any>> => {
    return apiRequest(`/admin/categories/${categoryId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  /**
   * Delete category
   */
  deleteCategory: async (categoryId: number): Promise<ApiResponse> => {
    return apiRequest(`/admin/categories/${categoryId}`, {
      method: 'DELETE',
    });
  },

  /**
   * Get all skills (admin only)
   */
  getSkills: async (filters: {
    search?: string;
    category?: string;
  } = {}): Promise<ApiResponse<any>> => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, String(value));
      }
    });
    return apiRequest(`/admin/skills?${params.toString()}`);
  },

  /**
   * Create skill
   */
  createSkill: async (data: {
    name: string;
    category?: string;
    is_active?: boolean;
  }): Promise<ApiResponse<any>> => {
    return apiRequest('/admin/skills', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Update skill
   */
  updateSkill: async (skillId: number, data: {
    name?: string;
    category?: string;
    is_active?: boolean;
  }): Promise<ApiResponse<any>> => {
    return apiRequest(`/admin/skills/${skillId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  /**
   * Delete skill
   */
  deleteSkill: async (skillId: number): Promise<ApiResponse> => {
    return apiRequest(`/admin/skills/${skillId}`, {
      method: 'DELETE',
    });
  },
};

