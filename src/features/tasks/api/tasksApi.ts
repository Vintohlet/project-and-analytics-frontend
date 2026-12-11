import { httpClient } from '@/shared/api/httpClient';
import type {
  CreateTaskPayload,
  TaskItem,
  TaskProjectSummary,
  TasksListResponse,
  TasksQueryParams,
  UpdateTaskPayload,
} from '../model/types';

interface ProjectsOptionsResponse {
  items: TaskProjectSummary[];
}

export const tasksApi = {
  async getTasks(params?: TasksQueryParams): Promise<TasksListResponse> {
    const { data } = await httpClient.get<TasksListResponse>('/tasks', {
      params: {
        ...(params?.projectId ? { projectId: params.projectId } : {}),
        ...(params?.status ? { status: params.status } : {}),
        ...(params?.priority ? { priority: params.priority } : {}),
        ...(params?.search?.trim() ? { search: params.search.trim() } : {}),
        ...(params?.page ? { page: params.page } : {}),
        ...(params?.limit ? { limit: params.limit } : {}),
      },
    });
    return data;
  },

  async getProjectOptions(): Promise<TaskProjectSummary[]> {
    const { data } =
      await httpClient.get<ProjectsOptionsResponse>('/projects');
    return data.items.map((item) => ({
      id: item.id,
      code: item.code,
      name: item.name,
    }));
  },

  async createTask(payload: CreateTaskPayload): Promise<TaskItem> {
    const { data } = await httpClient.post<TaskItem>('/tasks', payload);
    return data;
  },

  async updateTask(id: string, payload: UpdateTaskPayload): Promise<TaskItem> {
    const { data } = await httpClient.patch<TaskItem>(`/tasks/${id}`, payload);
    return data;
  },

  async deleteTask(id: string): Promise<{ deleted: boolean; id: string }> {
    const { data } = await httpClient.delete<{ deleted: boolean; id: string }>(
      `/tasks/${id}`,
    );
    return data;
  },
};
