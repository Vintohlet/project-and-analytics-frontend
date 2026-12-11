import { httpClient } from '@/shared/api/httpClient';
import type {
  CreateProjectPayload,
  ProjectItem,
  ProjectsListResponse,
  ProjectsQueryParams,
  UpdateProjectPayload,
} from '../model/types';

export const projectsApi = {
  async getProjects(
    params?: ProjectsQueryParams,
  ): Promise<ProjectsListResponse> {
    const { data } = await httpClient.get<ProjectsListResponse>('/projects', {
      params: {
        ...(params?.status ? { status: params.status } : {}),
        ...(params?.search?.trim() ? { search: params.search.trim() } : {}),
      },
    });
    return data;
  },

  async getProject(id: string): Promise<ProjectItem> {
    const { data } = await httpClient.get<ProjectItem>(`/projects/${id}`);
    return data;
  },

  async createProject(payload: CreateProjectPayload): Promise<ProjectItem> {
    const { data } = await httpClient.post<ProjectItem>('/projects', payload);
    return data;
  },

  async updateProject(
    id: string,
    payload: UpdateProjectPayload,
  ): Promise<ProjectItem> {
    const { data } = await httpClient.patch<ProjectItem>(
      `/projects/${id}`,
      payload,
    );
    return data;
  },

  async deleteProject(id: string): Promise<{ deleted: boolean; id: string }> {
    const { data } = await httpClient.delete<{ deleted: boolean; id: string }>(
      `/projects/${id}`,
    );
    return data;
  },
};
