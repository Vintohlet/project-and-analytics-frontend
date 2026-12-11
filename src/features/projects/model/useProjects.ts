import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAppDispatch } from '@/app/store/hooks';
import { showSnackbar } from '@/app/store/slices/uiSlice';
import { getApiErrorMessage } from '@/shared/api/httpClient';
import { queryKeys } from '@/shared/api/queryKeys';
import { projectsApi } from '../api/projectsApi';
import type {
  CreateProjectPayload,
  ProjectsQueryParams,
  UpdateProjectPayload,
} from './types';

export function useProjectsQuery(params?: ProjectsQueryParams) {
  return useQuery({
    queryKey: queryKeys.projects.list({
      status: params?.status ?? '',
      search: params?.search ?? '',
    }),
    queryFn: () => projectsApi.getProjects(params),
  });
}

export function useProjectQuery(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.projects.detail(id ?? ''),
    queryFn: () => projectsApi.getProject(id!),
    enabled: Boolean(id),
  });
}

export function useCreateProjectMutation() {
  const queryClient = useQueryClient();
  const dispatch = useAppDispatch();

  return useMutation({
    mutationFn: (payload: CreateProjectPayload) =>
      projectsApi.createProject(payload),
    onSuccess: (project) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.projects.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.analytics.all });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.notifications.all,
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.me });
      dispatch(
        showSnackbar({
          message: `Project ${project.code} created successfully.`,
          severity: 'success',
        }),
      );
    },
    onError: (error) => {
      dispatch(
        showSnackbar({
          message: getApiErrorMessage(error, 'Failed to create project.'),
          severity: 'error',
        }),
      );
    },
  });
}

export function useUpdateProjectMutation() {
  const queryClient = useQueryClient();
  const dispatch = useAppDispatch();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateProjectPayload;
    }) => projectsApi.updateProject(id, payload),
    onSuccess: (project) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.projects.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.analytics.all });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.notifications.all,
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.me });
      dispatch(
        showSnackbar({
          message: `Project ${project.code} updated.`,
          severity: 'success',
        }),
      );
    },
    onError: (error) => {
      dispatch(
        showSnackbar({
          message: getApiErrorMessage(error, 'Failed to update project.'),
          severity: 'error',
        }),
      );
    },
  });
}

export function useDeleteProjectMutation() {
  const queryClient = useQueryClient();
  const dispatch = useAppDispatch();

  return useMutation({
    mutationFn: (id: string) => projectsApi.deleteProject(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.projects.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.analytics.all });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.notifications.all,
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.me });
      dispatch(
        showSnackbar({
          message: 'Project deleted.',
          severity: 'info',
        }),
      );
    },
    onError: (error) => {
      dispatch(
        showSnackbar({
          message: getApiErrorMessage(error, 'Failed to delete project.'),
          severity: 'error',
        }),
      );
    },
  });
}
