import { Chip } from '@mui/material';

export type ProjectStatus =
  | 'PLANNING'
  | 'ACTIVE'
  | 'ON_HOLD'
  | 'COMPLETED'
  | 'ARCHIVED';

export type TaskStatus =
  | 'TODO'
  | 'IN_PROGRESS'
  | 'IN_REVIEW'
  | 'DONE'
  | 'BLOCKED';

export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

const TASK_STATUS_META: Record<
  TaskStatus,
  { label: string; color: string; bg: string }
> = {
  TODO: { label: 'To Do', color: '#475569', bg: '#F1F5F9' },
  IN_PROGRESS: { label: 'In Progress', color: '#1D4ED8', bg: '#DBEAFE' },
  IN_REVIEW: { label: 'In Review', color: '#7C3AED', bg: '#EDE9FE' },
  DONE: { label: 'Done', color: '#15803D', bg: '#DCFCE7' },
  BLOCKED: { label: 'Blocked', color: '#B91C1C', bg: '#FEE2E2' },
};

const TASK_PRIORITY_META: Record<
  TaskPriority,
  { label: string; color: string; bg: string }
> = {
  LOW: { label: 'Low', color: '#475569', bg: '#F1F5F9' },
  MEDIUM: { label: 'Medium', color: '#0369A1', bg: '#E0F2FE' },
  HIGH: { label: 'High', color: '#B45309', bg: '#FEF3C7' },
  CRITICAL: { label: 'Critical', color: '#B91C1C', bg: '#FEE2E2' },
};

const PROJECT_STATUS_META: Record<
  ProjectStatus,
  { label: string; color: string; bg: string }
> = {
  PLANNING: { label: 'Planning', color: '#0369A1', bg: '#E0F2FE' },
  ACTIVE: { label: 'Active', color: '#1D4ED8', bg: '#DBEAFE' },
  ON_HOLD: { label: 'On Hold', color: '#B45309', bg: '#FEF3C7' },
  COMPLETED: { label: 'Completed', color: '#15803D', bg: '#DCFCE7' },
  ARCHIVED: { label: 'Archived', color: '#475569', bg: '#F1F5F9' },
};

export function TaskStatusChip({ status }: { status: TaskStatus }) {
  const meta = TASK_STATUS_META[status];
  return (
    <Chip
      label={meta.label}
      size="small"
      sx={{
        fontWeight: 600,
        fontSize: '0.75rem',
        color: meta.color,
        bgcolor: meta.bg,
        borderRadius: 1.5,
      }}
    />
  );
}

export function TaskPriorityChip({ priority }: { priority: TaskPriority }) {
  const meta = TASK_PRIORITY_META[priority];
  return (
    <Chip
      label={meta.label}
      size="small"
      sx={{
        fontWeight: 600,
        fontSize: '0.75rem',
        color: meta.color,
        bgcolor: meta.bg,
        borderRadius: 1.5,
      }}
    />
  );
}

export function ProjectStatusChip({ status }: { status: ProjectStatus }) {
  const meta = PROJECT_STATUS_META[status];
  return (
    <Chip
      label={meta.label}
      size="small"
      sx={{
        fontWeight: 600,
        fontSize: '0.75rem',
        color: meta.color,
        bgcolor: meta.bg,
        borderRadius: 1.5,
      }}
    />
  );
}
