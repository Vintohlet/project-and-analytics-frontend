import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAppDispatch } from '@/app/store/hooks';
import { showSnackbar } from '@/app/store/slices/uiSlice';
import { getApiErrorMessage } from '@/shared/api/httpClient';
import { queryKeys } from '@/shared/api/queryKeys';
import { tasksApi } from '../api/tasksApi';
import type {
  CreateTaskPayload,
  TasksQueryParams,
  UpdateTaskPayload,
} from './types';

export function useTasksQuery(params: TasksQueryParams) {
  return useQuery({
    queryKey: queryKeys.tasks.list({
      projectId: params.projectId ?? '',
      status: params.status ?? '',
      priority: params.priority ?? '',
      search: params.search ?? '',
      page: params.page ?? 1,
      limit: params.limit ?? 10,
    }),
    queryFn: () => tasksApi.getTasks(params),
    placeholderData: (previous) => previous,
  });
}

export function useTaskProjectOptionsQuery(enabled = true) {
  return useQuery({
    queryKey: queryKeys.projects.list({ scope: 'task-options' }),
    queryFn: tasksApi.getProjectOptions,
    enabled,
    staleTime: 60_000,
  });
}

export function useCreateTaskMutation() {
  const queryClient = useQueryClient();
  const dispatch = useAppDispatch();

  return useMutation({
    mutationFn: (payload: CreateTaskPayload) => tasksApi.createTask(payload),
    onSuccess: (task) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.projects.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.analytics.all });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.notifications.all,
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.me });
      dispatch(
        showSnackbar({
          message: `Task "${task.title}" created.`,
          severity: 'success',
        }),
      );
    },
    onError: (error) => {
      dispatch(
        showSnackbar({
          message: getApiErrorMessage(error, 'Failed to create task.'),
          severity: 'error',
        }),
      );
    },
  });
}

export function useUpdateTaskMutation() {
  const queryClient = useQueryClient();
  const dispatch = useAppDispatch();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateTaskPayload }) =>
      tasksApi.updateTask(id, payload),
    onSuccess: (task) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.projects.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.analytics.all });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.notifications.all,
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.me });
      dispatch(
        showSnackbar({
          message: `Task "${task.title}" updated.`,
          severity: 'success',
        }),
      );
    },
    onError: (error) => {
      dispatch(
        showSnackbar({
          message: getApiErrorMessage(error, 'Failed to update task.'),
          severity: 'error',
        }),
      );
    },
  });
}

export function useDeleteTaskMutation() {
  const queryClient = useQueryClient();
  const dispatch = useAppDispatch();

  return useMutation({
    mutationFn: (id: string) => tasksApi.deleteTask(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.projects.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.analytics.all });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.notifications.all,
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.me });
      dispatch(
        showSnackbar({
          message: 'Task deleted.',
          severity: 'info',
        }),
      );
    },
    onError: (error) => {
      dispatch(
        showSnackbar({
          message: getApiErrorMessage(error, 'Failed to delete task.'),
          severity: 'error',
        }),
      );
    },
  });
}
