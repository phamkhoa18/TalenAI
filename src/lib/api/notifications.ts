/**
 * Notification API Service
 */

import { apiRequest, ApiResponse } from './config';

export interface Notification {
  id: number;
  user_id: number;
  title: string;
  message: string;
  type: string;
  link?: string;
  link_text?: string;
  metadata?: any;
  is_read: boolean;
  is_archived: boolean;
  created_at: string;
  read_at?: string;
}

export const notificationsApi = {
  /**
   * Get notifications
   */
  getNotifications: async (filters: {
    page?: number;
    per_page?: number;
    is_read?: string;
    type?: string;
  } = {}): Promise<ApiResponse<{
    notifications: Notification[];
    pagination: any;
    unread_count: number;
  }>> => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, String(value));
      }
    });
    return apiRequest(`/notifications?${params.toString()}`);
  },

  /**
   * Get unread count
   */
  getUnreadCount: async (): Promise<ApiResponse<{ unread_count: number }>> => {
    return apiRequest('/notifications/unread-count');
  },

  /**
   * Mark notification as read
   */
  markAsRead: async (notificationId: number): Promise<ApiResponse<Notification>> => {
    return apiRequest(`/notifications/${notificationId}/read`, {
      method: 'PUT',
    });
  },

  /**
   * Mark all notifications as read
   */
  markAllAsRead: async (): Promise<ApiResponse> => {
    return apiRequest('/notifications/read-all', {
      method: 'PUT',
    });
  },

  /**
   * Archive notification
   */
  archiveNotification: async (notificationId: number): Promise<ApiResponse> => {
    return apiRequest(`/notifications/${notificationId}/archive`, {
      method: 'PUT',
    });
  },

  /**
   * Archive all read notifications
   */
  archiveAll: async (): Promise<ApiResponse> => {
    return apiRequest('/notifications/archive-all', {
      method: 'PUT',
    });
  },

  /**
   * Delete notification
   */
  deleteNotification: async (notificationId: number): Promise<ApiResponse> => {
    return apiRequest(`/notifications/${notificationId}`, {
      method: 'DELETE',
    });
  },
};

