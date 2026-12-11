import type {
  ProjectStatus,
  TaskPriority,
  TaskStatus,
} from '@/shared/ui/StatusChips';

export interface DashboardSummary {
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  blockedTasks: number;
  completionRate: number;
  totalBudget: number;
  totalSpent: number;
  budgetUtilization: number;
  totalEstimatedHours: number;
  totalLoggedHours: number;
  unreadNotifications: number;
}

export interface StatusDistributionItem {
  status: TaskStatus;
  count: number;
}

export interface PriorityDistributionItem {
  priority: TaskPriority;
  count: number;
}

export interface ProjectBudgetItem {
  projectId: string;
  code: string;
  name: string;
  status: ProjectStatus;
  budget: number;
  spent: number;
  taskCount: number;
  completedTaskCount: number;
  progress: number;
}

export interface ActivityTimelinePoint {
  date: string;
  created: number;
  completed: number;
  hoursLogged: number;
  cost: number;
}

export interface RecentTaskItem {
  id: string;
  projectId: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  estimatedHours: number;
  loggedHours: number;
  cost: number;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
  project: {
    id: string;
    code: string;
    name: string;
  };
}

export interface DashboardResponse {
  summary: DashboardSummary;
  tasksByStatus: StatusDistributionItem[];
  tasksByPriority: PriorityDistributionItem[];
  budgetByProject: ProjectBudgetItem[];
  activityTimeline: ActivityTimelinePoint[];
  recentTasks: RecentTaskItem[];
}

export interface DashboardProjectOption {
  id: string;
  code: string;
  name: string;
}
