import { httpClient } from '@/shared/api/httpClient';
import type {
  DashboardProjectOption,
  DashboardResponse,
} from '../model/types';

interface ProjectsListLiteResponse {
  items: DashboardProjectOption[];
}

export const dashboardApi = {
  async getDashboard(projectId?: string | null): Promise<DashboardResponse> {
    const { data } = await httpClient.get<DashboardResponse>(
      '/analytics/dashboard',
      {
        params: projectId ? { projectId } : undefined,
      },
    );
    return data;
  },

  async getProjectOptions(): Promise<DashboardProjectOption[]> {
    const { data } =
      await httpClient.get<ProjectsListLiteResponse>('/projects');
    return data.items.map((item) => ({
      id: item.id,
      code: item.code,
      name: item.name,
    }));
  },
};
