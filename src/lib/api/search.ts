/**
 * Search History API Service
 */

import { apiRequest, ApiResponse } from './config';

export interface SearchHistoryItem {
  query: string;
  count?: number;
}

export interface PopularSearchesResponse {
  searches: SearchHistoryItem[];
}

export interface RecentSearchesResponse {
  searches: string[];
}

export const searchApi = {
  /**
   * Save search query to history
   */
  saveSearchHistory: async (searchQuery: string, filters?: any): Promise<ApiResponse> => {
    return apiRequest('/search/history', {
      method: 'POST',
      body: JSON.stringify({
        search_query: searchQuery,
        filters: filters,
      }),
    });
  },

  /**
   * Get popular searches
   */
  getPopularSearches: async (limit: number = 10, days: number = 30): Promise<ApiResponse<PopularSearchesResponse>> => {
    return apiRequest<PopularSearchesResponse>(`/search/popular?limit=${limit}&days=${days}`);
  },

  /**
   * Get recent searches for current user
   */
  getRecentSearches: async (limit: number = 10): Promise<ApiResponse<RecentSearchesResponse>> => {
    return apiRequest<RecentSearchesResponse>(`/search/recent?limit=${limit}`);
  },
};

