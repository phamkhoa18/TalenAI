/**
 * Companies API Service
 */

import { apiRequest, ApiResponse } from './config';

export interface Company {
  id: number;
  employer_id: number;
  name: string;
  slug: string;
  logo?: string;
  cover_image?: string;
  industry?: string;
  company_size?: string;
  website?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  province?: string;
  district?: string;
  description?: string;
  about?: string;
  benefits?: string[];
  rating: number;
  total_reviews: number;
  total_jobs: number;
  total_views: number;
  is_featured: boolean;
  is_verified: boolean;
  is_active: boolean;
  business_license?: string;
  tax_code?: string;
  verification_status?: 'pending' | 'verified' | 'rejected';
  verified_at?: string;
  created_at?: string;
  updated_at?: string;
}

export interface CompanyFilters {
  page?: number;
  per_page?: number;
  search?: string;
  industry?: string;
  location?: string;
  is_featured?: boolean;
  is_verified?: boolean;
  sort_by?: string;
  order?: 'asc' | 'desc';
}

export interface CompaniesResponse {
  companies: Company[];
  pagination: {
    page: number;
    per_page: number;
    total: number;
    pages: number;
  };
}

export const companiesApi = {
  /**
   * Get list of companies
   */
  getCompanies: async (filters: CompanyFilters = {}): Promise<ApiResponse<CompaniesResponse>> => {
    const params = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, String(value));
      }
    });

    return apiRequest<CompaniesResponse>(`/companies?${params.toString()}`);
  },

  /**
   * Get company by ID
   */
  getCompanyById: async (id: number): Promise<ApiResponse<{ company: Company }>> => {
    return apiRequest<{ company: Company }>(`/companies/${id}`);
  },

  /**
   * Get company by slug
   */
  getCompanyBySlug: async (slug: string): Promise<ApiResponse<Company>> => {
    // Encode slug to handle special characters
    const encodedSlug = encodeURIComponent(slug);
    const endpoint = `/companies/slug/${encodedSlug}`;
    console.log('[API] getCompanyBySlug - Original slug:', slug);
    console.log('[API] getCompanyBySlug - Encoded slug:', encodedSlug);
    console.log('[API] getCompanyBySlug - Full URL:', endpoint);
    
    try {
      const response = await apiRequest<Company>(endpoint);
      console.log('[API] getCompanyBySlug - Response received:', response);
      return response;
    } catch (error) {
      console.error('[API] getCompanyBySlug - Error:', error);
      throw error;
    }
  },

  /**
   * Get featured companies
   */
  getFeaturedCompanies: async (limit: number = 10): Promise<ApiResponse<{ companies: Company[] }>> => {
    return apiRequest<{ companies: Company[] }>(`/companies/featured?limit=${limit}`);
  },

  /**
   * Get jobs by company
   */
  getCompanyJobs: async (companyId: number): Promise<ApiResponse<{ jobs: unknown[] }>> => {
    return apiRequest<{ jobs: unknown[] }>(`/companies/${companyId}/jobs`);
  },

  /**
   * Get employer's company
   */
  getMyCompany: async (): Promise<ApiResponse<{ company: Company }>> => {
    return apiRequest<{ company: Company }>('/employer/company');
  },

  /**
   * Update employer's company
   */
  updateMyCompany: async (data: Partial<Company>): Promise<ApiResponse<{ company: Company }>> => {
    return apiRequest<{ company: Company }>('/employer/company', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  /**
   * Create company
   */
  createCompany: async (data: Partial<Company>): Promise<ApiResponse<{ company: Company }>> => {
    return apiRequest<{ company: Company }>('/companies', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Check tax code and get company info
   */
  checkTaxCode: async (taxCode: string): Promise<ApiResponse<{
    company_name: string;
    company_name_en?: string;
    short_name?: string;
    address?: string;
  }>> => {
    return apiRequest(`/tax-code/check/${taxCode}`);
  },
};







