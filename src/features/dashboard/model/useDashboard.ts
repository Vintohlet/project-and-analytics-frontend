import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api/queryKeys';
import { dashboardApi } from '../api/dashboardApi';

export function useDashboardQuery(projectId: string | null) {
  return useQuery({
    queryKey: queryKeys.analytics.dashboard(projectId),
    queryFn: () => dashboardApi.getDashboard(projectId),
    staleTime: 30_000,
  });
}

export function useDashboardProjectOptionsQuery() {
  return useQuery({
    queryKey: queryKeys.projects.list({ scope: 'dashboard-filter' }),
    queryFn: dashboardApi.getProjectOptions,
    staleTime: 60_000,
  });
}
