import type { TaskPriority, TaskStatus } from '@/shared/ui/StatusChips';
import type {
  LedgerSummaryMetrics,
  LedgerTaskRecord,
  ProcessedLedgerRecord,
  SortDirection,
  SortField,
} from './types';

const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  LOW: 15,
  MEDIUM: 35,
  HIGH: 68,
  CRITICAL: 92,
};

const STATUS_RISK_MULTIPLIER: Record<TaskStatus, number> = {
  DONE: 0.15,
  IN_REVIEW: 0.45,
  IN_PROGRESS: 0.75,
  TODO: 0.65,
  BLOCKED: 1.35,
};

/**
 * Computes a derived risk & efficiency score for a ledger task record.
 * Intentionally performs realistic multi-factor analytics work across all rows.
 */
export function computeRecordMetrics(
  record: LedgerTaskRecord,
): ProcessedLedgerRecord {
  const overrun =
    record.estimatedHours > 0
      ? Math.max(0, (record.loggedHours - record.estimatedHours) / record.estimatedHours)
      : 0;

  let weightedFactor = 0;
  for (let i = 0; i < 60; i++) {
    weightedFactor += Math.sqrt((record.cost + i * 7 + 1) * (overrun + 1.05)) % 1;
  }

  const baseRisk =
    PRIORITY_WEIGHT[record.priority] * STATUS_RISK_MULTIPLIER[record.status];
  const costPressure = Math.min(25, record.cost / 220);
  const riskScore = Math.min(
    100,
    Math.round(baseRisk + overrun * 28 + costPressure + (weightedFactor % 4)),
  );

  const efficiencyRatio =
    record.estimatedHours > 0
      ? Number(((record.loggedHours / record.estimatedHours) * 100).toFixed(1))
      : 0;

  return {
    ...record,
    riskScore,
    efficiencyRatio,
  };
}

export function filterSortAndAggregate(
  enrichedRecords: ProcessedLedgerRecord[],
  filters: {
    search: string;
    status: TaskStatus | '';
    priority: TaskPriority | '';
    projectCode: string;
    sortField: SortField;
    sortDirection: SortDirection;
  },
): {
  rows: ProcessedLedgerRecord[];
  summary: LedgerSummaryMetrics;
} {
  const normalizedQuery = filters.search.trim().toLowerCase();

  const filtered = enrichedRecords.filter((item) => {
    if (filters.status && item.status !== filters.status) return false;
    if (filters.priority && item.priority !== filters.priority) return false;
    if (filters.projectCode && item.project.code !== filters.projectCode) {
      return false;
    }
    if (normalizedQuery) {
      const matchesTitle = item.title.toLowerCase().includes(normalizedQuery);
      const matchesProject = item.project.code
        .toLowerCase()
        .includes(normalizedQuery);
      const matchesTag = item.tags.some((t) =>
        t.toLowerCase().includes(normalizedQuery),
      );
      if (!matchesTitle && !matchesProject && !matchesTag) return false;
    }
    return true;
  });

  const dir = filters.sortDirection === 'asc' ? 1 : -1;
  const sorted = [...filtered].sort((a, b) => {
    switch (filters.sortField) {
      case 'title':
        return a.title.localeCompare(b.title) * dir;
      case 'cost':
        return (a.cost - b.cost) * dir;
      case 'loggedHours':
        return (a.loggedHours - b.loggedHours) * dir;
      case 'riskScore':
        return (a.riskScore - b.riskScore) * dir;
      case 'createdAt':
      default:
        return (
          (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) *
          dir
        );
    }
  });

  let totalCost = 0;
  let totalLoggedHours = 0;
  let riskSum = 0;
  let highRiskCount = 0;

  for (const row of sorted) {
    totalCost += row.cost;
    totalLoggedHours += row.loggedHours;
    riskSum += row.riskScore;
    if (row.riskScore >= 70) highRiskCount += 1;
  }

  return {
    rows: sorted,
    summary: {
      filteredCount: sorted.length,
      totalCost: Math.round(totalCost),
      totalLoggedHours: Number(totalLoggedHours.toFixed(1)),
      avgRiskScore:
        sorted.length > 0 ? Math.round(riskSum / sorted.length) : 0,
      highRiskCount,
    },
  };
}

export function processLedgerDataset(
  records: LedgerTaskRecord[],
  filters: {
    search: string;
    status: TaskStatus | '';
    priority: TaskPriority | '';
    projectCode: string;
    sortField: SortField;
    sortDirection: SortDirection;
  },
): {
  rows: ProcessedLedgerRecord[];
  summary: LedgerSummaryMetrics;
} {
  return filterSortAndAggregate(records.map(computeRecordMetrics), filters);
}
