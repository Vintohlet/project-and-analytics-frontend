import type { TaskPriority, TaskStatus } from '@/shared/ui/StatusChips';

export interface LedgerTaskRecord {
  id: string;
  projectId: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  estimatedHours: number;
  loggedHours: number;
  cost: number;
  tags: string[];
  dueDate: string | null;
  createdAt: string;
  project: {
    id: string;
    code: string;
    name: string;
  };
  assignee: {
    id: string;
    fullName: string;
    username: string;
  } | null;
}

export interface LedgerResponse {
  items: LedgerTaskRecord[];
  meta: {
    total: number;
    returned: number;
  };
}

export type SortField = 'createdAt' | 'title' | 'cost' | 'loggedHours' | 'riskScore';
export type SortDirection = 'asc' | 'desc';

export interface ProcessedLedgerRecord extends LedgerTaskRecord {
  riskScore: number;
  efficiencyRatio: number;
}

export interface LedgerSummaryMetrics {
  filteredCount: number;
  totalCost: number;
  totalLoggedHours: number;
  avgRiskScore: number;
  highRiskCount: number;
}
