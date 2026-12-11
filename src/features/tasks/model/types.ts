import type { TaskPriority, TaskStatus } from '@/shared/ui/StatusChips';

export interface TaskProjectSummary {
  id: string;
  code: string;
  name: string;
}

export interface TaskAssigneeSummary {
  id: string;
  fullName: string;
  username: string;
  avatarUrl: string | null;
}

export interface TaskItem {
  id: string;
  projectId: string;
  assigneeId: string | null;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  estimatedHours: number;
  loggedHours: number;
  cost: number;
  tags: string[];
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
  project: TaskProjectSummary;
  assignee: TaskAssigneeSummary | null;
}

export interface TasksListResponse {
  items: TaskItem[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface TasksQueryParams {
  projectId?: string;
  status?: TaskStatus | '';
  priority?: TaskPriority | '';
  search?: string;
  page?: number;
  limit?: number;
}

export interface CreateTaskPayload {
  projectId: string;
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  estimatedHours?: number;
  loggedHours?: number;
  cost?: number;
  tags?: string[];
  dueDate?: string;
}

export interface UpdateTaskPayload {
  title?: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  estimatedHours?: number;
  loggedHours?: number;
  cost?: number;
  tags?: string[];
  dueDate?: string | null;
}
