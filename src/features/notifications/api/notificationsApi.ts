import { httpClient } from '@/shared/api/httpClient';
import type {
  NotificationItem,
  NotificationsListResponse,
} from '../model/types';

export const notificationsApi = {
  async getNotifications(
    unreadOnly = false,
  ): Promise<NotificationsListResponse> {
    const { data } = await httpClient.get<NotificationsListResponse>(
      '/notifications',
      {
        params: unreadOnly ? { unreadOnly: true } : undefined,
      },
    );
    return data;
  },

  async markAsRead(id: string): Promise<NotificationItem> {
    const { data } = await httpClient.patch<NotificationItem>(
      `/notifications/${id}/read`,
    );
    return data;
  },

  async markAllAsRead(): Promise<{ updatedCount: number }> {
    const { data } = await httpClient.patch<{ updatedCount: number }>(
      '/notifications/read-all',
    );
    return data;
  },

  async deleteNotification(id: string): Promise<{ deleted: boolean; id: string }> {
    const { data } = await httpClient.delete<{ deleted: boolean; id: string }>(
      `/notifications/${id}`,
    );
    return data;
  },
};
