/**
 * API Configuration
 */

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
export const BACKEND_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000';

/**
 * Convert relative upload URL to full backend URL
 */
export function getFileUrl(url: string | null | undefined): string {
  if (!url) return '';
  
  // If already a full URL, return as is
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  
  // If starts with /uploads, convert to backend URL
  if (url.startsWith('/uploads/')) {
    return `${BACKEND_BASE_URL}${url}`;
  }
  
  // Otherwise return as is
  return url;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: Record<string, string>;
}

/**
 * Get auth token from localStorage
 */
export const getAuthToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
};

/**
 * Set auth token to localStorage
 */
export const setAuthToken = (token: string): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem('token', token);
};

/**
 * Remove auth token from localStorage
 */
export const removeAuthToken = (): void => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('token');
};

/**
 * Base fetch function with error handling
 */
export async function apiRequest<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const token = getAuthToken();
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    // Check if response is ok before parsing
    if (!response.ok) {
      // Handle 405 Method Not Allowed specifically
      if (response.status === 405) {
        return {
          success: false,
          message: `HTTP 405: Phương thức ${options.method || 'GET'} không được phép cho endpoint này`,
          errors: {},
        };
      }

      // Try to parse error response
      let errorData;
      try {
        errorData = await response.json();
      } catch {
        errorData = { 
          message: `HTTP ${response.status}: ${response.statusText}` 
        };
      }
      return {
        success: false,
        message: errorData.message || `HTTP ${response.status}: ${response.statusText}`,
        errors: errorData.errors || {},
      };
    }

    // Parse JSON response
    let data;
    try {
      data = await response.json();
    } catch (parseError) {
      return {
        success: false,
        message: 'Lỗi parse response từ server',
      };
    }

    return data;
  } catch (error) {
    console.error('API Request Error:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Lỗi kết nối đến server',
    };
  }
}

/**
 * Upload file to server
 */
export async function uploadFile(
  endpoint: string,
  file: File,
  additionalData?: Record<string, any>
): Promise<ApiResponse<{ url: string }>> {
  const token = getAuthToken();
  
  const formData = new FormData();
  formData.append('file', file);
  
  if (additionalData) {
    Object.keys(additionalData).forEach(key => {
      formData.append(key, additionalData[key]);
    });
  }

  try {
    const headers: HeadersInit = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'POST',
      headers,
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        message: data.message || 'Upload thất bại',
        errors: data.errors,
      };
    }

    return data;
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Lỗi upload file',
    };
  }
}






