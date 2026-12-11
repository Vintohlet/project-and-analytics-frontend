import type { ProjectStatus } from '@/shared/ui/StatusChips';

export interface ProjectOwnerSummary {
  id: string;
  fullName: string;
  username: string;
  avatarUrl: string | null;
}

export interface ProjectStats {
  taskCount: number;
  completedTaskCount: number;
  spent: number;
  totalLoggedHours: number;
  progress: number;
}

export interface ProjectItem {
  id: string;
  code: string;
  name: string;
  description: string | null;
  status: ProjectStatus;
  budget: number;
  startDate: string | null;
  endDate: string | null;
  isPublic: boolean;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
  owner: ProjectOwnerSummary;
  stats: ProjectStats;
}

export interface ProjectsListResponse {
  items: ProjectItem[];
  meta: {
    total: number;
  };
}

export interface ProjectsQueryParams {
  status?: ProjectStatus | '';
  search?: string;
}

export interface CreateProjectPayload {
  code: string;
  name: string;
  description?: string;
  status?: ProjectStatus;
  budget?: number;
  startDate?: string;
  endDate?: string;
  isPublic?: boolean;
}

export interface UpdateProjectPayload {
  name?: string;
  description?: string | null;
  status?: ProjectStatus;
  budget?: number;
  startDate?: string | null;
  endDate?: string | null;
  isPublic?: boolean;
}
