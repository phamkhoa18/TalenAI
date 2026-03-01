/**
 * Upload API Service
 */

import { uploadFile, ApiResponse } from './config';

export interface UploadResponse {
  url: string;
  avatar?: string;
  logo?: string;
  cover_image?: string;
}

export const uploadApi = {
  /**
   * Upload user avatar
   */
  uploadAvatar: async (file: File): Promise<ApiResponse<UploadResponse>> => {
    return uploadFile('/upload/avatar', file);
  },

  /**
   * Upload company logo
   */
  uploadCompanyLogo: async (file: File, companyId: number): Promise<ApiResponse<UploadResponse>> => {
    return uploadFile('/upload/company-logo', file, { company_id: companyId });
  },

  /**
   * Upload company cover image
   */
  uploadCompanyCover: async (file: File, companyId: number): Promise<ApiResponse<UploadResponse>> => {
    return uploadFile('/upload/company-cover', file, { company_id: companyId });
  },

  /**
   * Upload general image (CV photos, job images, etc.)
   */
  uploadGeneral: async (file: File, type: 'cv' | 'job' | 'general' = 'general'): Promise<ApiResponse<UploadResponse>> => {
    return uploadFile('/upload/general', file, { type });
  },

  /**
   * Upload file (generic)
   */
  uploadFile: async (formData: FormData): Promise<ApiResponse<{ url: string }>> => {
    const file = formData.get('file') as File;
    const type = formData.get('type') as string || 'general';
    
    return uploadFile('/upload/general', file, { type });
  },
};







