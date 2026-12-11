import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAppDispatch } from '@/app/store/hooks';
import { showSnackbar } from '@/app/store/slices/uiSlice';
import { getApiErrorMessage } from '@/shared/api/httpClient';
import { queryKeys } from '@/shared/api/queryKeys';
import { notificationsApi } from '../api/notificationsApi';

export function useNotificationsQuery(unreadOnly: boolean) {
  return useQuery({
    queryKey: queryKeys.notifications.list(unreadOnly),
    queryFn: () => notificationsApi.getNotifications(unreadOnly),
  });
}

export function useMarkNotificationReadMutation() {
  const queryClient = useQueryClient();
  const dispatch = useAppDispatch();

  return useMutation({
    mutationFn: (id: string) => notificationsApi.markAsRead(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.notifications.all,
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.me });
      void queryClient.invalidateQueries({ queryKey: queryKeys.analytics.all });
    },
    onError: (error) => {
      dispatch(
        showSnackbar({
          message: getApiErrorMessage(error, 'Failed to update notification.'),
          severity: 'error',
        }),
      );
    },
  });
}

export function useMarkAllNotificationsReadMutation() {
  const queryClient = useQueryClient();
  const dispatch = useAppDispatch();

  return useMutation({
    mutationFn: () => notificationsApi.markAllAsRead(),
    onSuccess: (result) => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.notifications.all,
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.me });
      void queryClient.invalidateQueries({ queryKey: queryKeys.analytics.all });
      dispatch(
        showSnackbar({
          message:
            result.updatedCount > 0
              ? `Marked ${result.updatedCount} notifications as read.`
              : 'All notifications are already read.',
          severity: 'success',
        }),
      );
    },
    onError: (error) => {
      dispatch(
        showSnackbar({
          message: getApiErrorMessage(
            error,
            'Failed to mark notifications as read.',
          ),
          severity: 'error',
        }),
      );
    },
  });
}

export function useDeleteNotificationMutation() {
  const queryClient = useQueryClient();
  const dispatch = useAppDispatch();

  return useMutation({
    mutationFn: (id: string) => notificationsApi.deleteNotification(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.notifications.all,
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.me });
      void queryClient.invalidateQueries({ queryKey: queryKeys.analytics.all });
      dispatch(
        showSnackbar({
          message: 'Notification removed.',
          severity: 'info',
        }),
      );
    },
    onError: (error) => {
      dispatch(
        showSnackbar({
          message: getApiErrorMessage(error, 'Failed to delete notification.'),
          severity: 'error',
        }),
      );
    },
  });
}
