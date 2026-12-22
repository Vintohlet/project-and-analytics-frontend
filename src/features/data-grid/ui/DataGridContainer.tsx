import { Profiler, useLayoutEffect, useRef, useState } from 'react';
import SearchIcon from '@mui/icons-material/Search';
import SpeedIcon from '@mui/icons-material/Speed';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  FormControl,
  FormControlLabel,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  Skeleton,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { getApiErrorMessage } from '@/shared/api/httpClient';
import { formatCurrency } from '@/shared/lib/formatters';
import { ErrorState } from '@/shared/ui/ErrorState';
import type { TaskPriority, TaskStatus } from '@/shared/ui/StatusChips';
import { processLedgerDataset } from '../model/ledgerCalculations';
import { perfTracker } from '../model/perfTracker';
import type { SortDirection, SortField } from '../model/types';
import { useLedgerDatasetQuery } from '../model/useLedgerDataset';
import { DataGridRow } from './DataGridRow';

/**
 * INITIAL (UNOPTIMIZED) DATA GRID CONTAINER:
 * Intentionally exhibits Assignment 2 performance bottlenecks:
 * 1. No virtualization — mounts all 2,500 table rows into the DOM simultaneously.
 * 2. No useMemo — recalculates filtering, sorting, and risk analytics on every render.
 * 3. No React.memo / useCallback — every row re-renders on unrelated state updates.
 */
export function DataGridContainer() {
  const ledgerQuery = useLedgerDatasetQuery(2500);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<TaskStatus | ''>('');
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | ''>('');
  const [projectFilter, setProjectFilter] = useState('');
  const [sortField, setSortField] = useState<SortField>('createdAt');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [highlightCritical, setHighlightCritical] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [notesCounter, setNotesCounter] = useState(0);

  // Direct DOM refs for React <Profiler> telemetry so logging never triggers extra re-renders
  const telemetryRef = useRef({
    commits: 0,
    lastDurationMs: 0,
    totalDurationMs: 0,
    lastRowRenders: 0,
    totalRowRenders: 0,
  });
  const telemetryBannerRef = useRef<HTMLDivElement | null>(null);

  const records = ledgerQuery.data?.items ?? [];

  perfTracker.markRenderStart();

  // Unoptimized: full dataset scan + expensive math + sorting executed on EVERY render
  const { rows, summary } = processLedgerDataset(records, {
    search,
    status: statusFilter,
    priority: priorityFilter,
    projectCode: projectFilter,
    sortField,
    sortDirection,
  });

  // Unoptimized: project options recomputed without memoization
  const projectCodes = Array.from(
    new Set(records.map((r) => r.project.code)),
  ).sort();

  // Unoptimized: unstable callback recreated on every render
  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const hasRecords = records.length > 0;

  useLayoutEffect(() => {
    if (!hasRecords) return;
    const { durationMs, rowRenders } = perfTracker.finishCommit();

    telemetryRef.current.commits += 1;
    telemetryRef.current.lastDurationMs = Number(durationMs.toFixed(1));
    telemetryRef.current.totalDurationMs = Number(
      (telemetryRef.current.totalDurationMs + durationMs).toFixed(1),
    );
    telemetryRef.current.lastRowRenders = rowRenders;
    telemetryRef.current.totalRowRenders += rowRenders;

    if (telemetryBannerRef.current) {
      const domNodes = document.querySelectorAll('*').length;
      const trCount = document.querySelectorAll('tbody tr').length;
      telemetryBannerRef.current.textContent = `Mode: Initial (Unoptimized) | Commits: ${telemetryRef.current.commits} | Last Commit: ${telemetryRef.current.lastDurationMs} ms | Cumulative: ${telemetryRef.current.totalDurationMs} ms | Last Row Renders: ${telemetryRef.current.lastRowRenders} | Mounted Rows: ${trCount} | DOM Nodes: ${domNodes.toLocaleString()}`;
    }
  });

  return (
    <Stack spacing={2.5}>
      {/* Header */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{
          justifyContent: 'space-between',
          alignItems: { xs: 'stretch', sm: 'center' },
        }}
      >
        <Box>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 0.5 }}>
            <Typography variant="h5">Enterprise Data Grid</Typography>
            <Chip
              label="Initial (Unoptimized)"
              size="small"
              color="warning"
              variant="outlined"
              sx={{ fontWeight: 600 }}
            />
          </Stack>
          <Typography variant="body2" color="text.secondary">
            Data-intensive ledger displaying {records.length.toLocaleString()} live PostgreSQL
            records with client-side risk scoring, filtering, and sorting
          </Typography>
        </Box>

        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <Button
            variant="outlined"
            color="secondary"
            size="small"
            onClick={() => setNotesCounter((c) => c + 1)}
          >
            Trigger Unrelated State ({notesCounter})
          </Button>
          {selectedIds.size > 0 ? (
            <Button
              variant="text"
              size="small"
              onClick={() => setSelectedIds(new Set())}
            >
              Clear Selected ({selectedIds.size})
            </Button>
          ) : null}
        </Stack>
      </Stack>

      {/* Live React Profiler Telemetry Bar */}
      <Card sx={{ bgcolor: '#F8FAFC' }}>
        <CardContent sx={{ py: 1.25, px: 2, '&:last-child': { pb: 1.25 } }}>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <SpeedIcon fontSize="small" color="action" />
            <Typography
              ref={telemetryBannerRef}
              data-testid="perf-telemetry"
              variant="caption"
              sx={{ fontFamily: 'Consolas, monospace', color: 'text.primary' }}
            >
              Mode: Initial (Unoptimized) | Waiting for initial render...
            </Typography>
          </Stack>
        </CardContent>
      </Card>

      {/* Summary KPI Cards */}
      <Box
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, 1fr)',
            lg: 'repeat(4, 1fr)',
          },
        }}
      >
        <Card>
          <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
            <Typography variant="caption" color="text.secondary">
              Matching Records
            </Typography>
            <Typography variant="h5">
              {summary.filteredCount.toLocaleString()}
            </Typography>
          </CardContent>
        </Card>
        <Card>
          <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
            <Typography variant="caption" color="text.secondary">
              Aggregated Cost
            </Typography>
            <Typography variant="h5">
              {formatCurrency(summary.totalCost)}
            </Typography>
          </CardContent>
        </Card>
        <Card>
          <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
            <Typography variant="caption" color="text.secondary">
              Total Logged Hours
            </Typography>
            <Typography variant="h5">
              {summary.totalLoggedHours.toLocaleString()}h
            </Typography>
          </CardContent>
        </Card>
        <Card>
          <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
            <Typography variant="caption" color="text.secondary">
              High-Risk Records (Score ≥ 70)
            </Typography>
            <Typography variant="h5">
              {summary.highRiskCount.toLocaleString()} (avg {summary.avgRiskScore})
            </Typography>
          </CardContent>
        </Card>
      </Box>

      {/* Filter & Sort Controls */}
      <Card>
        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
          <Stack spacing={1.5}>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5}>
              <TextField
                placeholder="Search 2,500+ records by title, code, or tag..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                fullWidth
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon fontSize="small" color="action" />
                      </InputAdornment>
                    ),
                  },
                }}
              />

              <FormControl size="small" sx={{ minWidth: { xs: '100%', md: 150 } }}>
                <InputLabel id="ledger-project-label">Project</InputLabel>
                <Select
                  labelId="ledger-project-label"
                  label="Project"
                  value={projectFilter}
                  onChange={(e) => setProjectFilter(e.target.value)}
                >
                  <MenuItem value="">All Projects</MenuItem>
                  {projectCodes.map((code) => (
                    <MenuItem key={code} value={code}>
                      {code}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl size="small" sx={{ minWidth: { xs: '100%', md: 145 } }}>
                <InputLabel id="ledger-status-label">Status</InputLabel>
                <Select
                  labelId="ledger-status-label"
                  label="Status"
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value as TaskStatus | '')
                  }
                >
                  <MenuItem value="">All Statuses</MenuItem>
                  <MenuItem value="TODO">To Do</MenuItem>
                  <MenuItem value="IN_PROGRESS">In Progress</MenuItem>
                  <MenuItem value="IN_REVIEW">In Review</MenuItem>
                  <MenuItem value="DONE">Done</MenuItem>
                  <MenuItem value="BLOCKED">Blocked</MenuItem>
                </Select>
              </FormControl>

              <FormControl size="small" sx={{ minWidth: { xs: '100%', md: 145 } }}>
                <InputLabel id="ledger-priority-label">Priority</InputLabel>
                <Select
                  labelId="ledger-priority-label"
                  label="Priority"
                  value={priorityFilter}
                  onChange={(e) =>
                    setPriorityFilter(e.target.value as TaskPriority | '')
                  }
                >
                  <MenuItem value="">All Priorities</MenuItem>
                  <MenuItem value="LOW">Low</MenuItem>
                  <MenuItem value="MEDIUM">Medium</MenuItem>
                  <MenuItem value="HIGH">High</MenuItem>
                  <MenuItem value="CRITICAL">Critical</MenuItem>
                </Select>
              </FormControl>
            </Stack>

            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2}
              sx={{
                justifyContent: 'space-between',
                alignItems: { xs: 'flex-start', sm: 'center' },
              }}
            >
              <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                <FormControl size="small" sx={{ minWidth: 155 }}>
                  <InputLabel id="ledger-sort-field-label">Sort By</InputLabel>
                  <Select
                    labelId="ledger-sort-field-label"
                    label="Sort By"
                    value={sortField}
                    onChange={(e) => setSortField(e.target.value as SortField)}
                  >
                    <MenuItem value="createdAt">Created Date</MenuItem>
                    <MenuItem value="title">Title</MenuItem>
                    <MenuItem value="cost">Cost</MenuItem>
                    <MenuItem value="loggedHours">Logged Hours</MenuItem>
                    <MenuItem value="riskScore">Risk Score</MenuItem>
                  </Select>
                </FormControl>

                <FormControl size="small" sx={{ minWidth: 125 }}>
                  <InputLabel id="ledger-sort-dir-label">Direction</InputLabel>
                  <Select
                    labelId="ledger-sort-dir-label"
                    label="Direction"
                    value={sortDirection}
                    onChange={(e) =>
                      setSortDirection(e.target.value as SortDirection)
                    }
                  >
                    <MenuItem value="desc">Descending</MenuItem>
                    <MenuItem value="asc">Ascending</MenuItem>
                  </Select>
                </FormControl>
              </Stack>

              <FormControlLabel
                control={
                  <Switch
                    checked={highlightCritical}
                    onChange={(e) => setHighlightCritical(e.target.checked)}
                    size="small"
                  />
                }
                label="Highlight Critical Rows"
              />
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      {/* Unvirtualized 2,500-row Table */}
      {ledgerQuery.isLoading ? (
        <Skeleton variant="rounded" height={480} sx={{ borderRadius: 3 }} />
      ) : ledgerQuery.isError ? (
        <ErrorState
          title="Unable to load ledger dataset"
          message={getApiErrorMessage(ledgerQuery.error)}
          onRetry={() => {
            void ledgerQuery.refetch();
          }}
        />
      ) : (
        <Profiler id="DataGridTable" onRender={() => {}}>
          <Card>
            <TableContainer sx={{ maxHeight: 560 }}>
              <Table stickyHeader size="small">
                <TableHead>
                  <TableRow
                    sx={{
                      '& th': {
                        bgcolor: '#F8FAFC',
                        fontWeight: 700,
                        fontSize: '0.73rem',
                        textTransform: 'uppercase',
                        color: 'text.secondary',
                        px: 1.5,
                        whiteSpace: 'nowrap',
                      },
                    }}
                  >
                    <TableCell padding="checkbox" />
                    <TableCell>Task Record</TableCell>
                    <TableCell>Project</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Priority</TableCell>
                    <TableCell align="right">Hours</TableCell>
                    <TableCell align="right">Cost</TableCell>
                    <TableCell align="right">Risk</TableCell>
                    <TableCell align="right">Due Date</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {rows.map((record) => (
                    <DataGridRow
                      key={record.id}
                      record={record}
                      isSelected={selectedIds.has(record.id)}
                      highlightCritical={highlightCritical}
                      onToggleSelect={(id) => handleToggleSelect(id)}
                    />
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        </Profiler>
      )}
    </Stack>
  );
}
