/**
 * Categories API Service
 */

import { apiRequest, ApiResponse } from './config';

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  parent_id?: number;
  is_active: boolean;
  sort_order: number;
  job_count?: number;
  children?: Category[];
}

export const categoriesApi = {
  /**
   * Get all categories (public)
   * @param parent_id - Optional: filter by parent_id (null for root categories)
   * @param include_job_count - Include job count in response
   */
  getCategories: async (params?: {
    parent_id?: number | null;
    include_job_count?: boolean;
    get_all?: boolean;  // Get all categories (both parent and children)
  }): Promise<ApiResponse<{ categories: Category[] }>> => {
    const queryParams = new URLSearchParams();
    if (params?.parent_id !== undefined) {
      if (params.parent_id === null) {
        // For root categories, don't send parent_id
        queryParams.append('parent_id', '');
      } else {
        queryParams.append('parent_id', params.parent_id.toString());
      }
    }
    if (params?.include_job_count !== undefined) {
      queryParams.append('include_job_count', params.include_job_count.toString());
    }
    if (params?.get_all !== undefined) {
      queryParams.append('get_all', params.get_all.toString());
    }
    
    const queryString = queryParams.toString();
    // Ensure no trailing slash to avoid redirect issues
    const endpoint = `/categories${queryString ? `?${queryString}` : ''}`;
    return apiRequest(endpoint);
  },

  /**
   * Get category by ID
   */
  getCategory: async (categoryId: number): Promise<ApiResponse<Category>> => {
    return apiRequest(`/categories/${categoryId}`);
  },

  /**
   * Get popular categories
   */
  getPopularCategories: async (limit: number = 10): Promise<ApiResponse<{ categories: Category[] }>> => {
    return apiRequest(`/categories/popular?limit=${limit}`);
  },

  /**
   * Get category by slug
   */
  getCategoryBySlug: async (slug: string): Promise<ApiResponse<Category>> => {
    // Slug should already be URL-friendly, just use it directly
    // Backend will handle URL decoding
    return apiRequest(`/categories/slug/${slug}`);
  },
};

