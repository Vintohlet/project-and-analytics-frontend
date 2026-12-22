import {
  Profiler,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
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
  TextField,
  Typography,
} from '@mui/material';
import { useVirtualizer } from '@tanstack/react-virtual';
import { getApiErrorMessage } from '@/shared/api/httpClient';
import { useDebounce } from '@/shared/hooks/useDebounce';
import { ErrorState } from '@/shared/ui/ErrorState';
import type { TaskPriority, TaskStatus } from '@/shared/ui/StatusChips';
import {
  computeRecordMetrics,
  filterSortAndAggregate,
} from '../model/ledgerCalculations';
import { perfTracker } from '../model/perfTracker';
import type { SortDirection, SortField } from '../model/types';
import { useLedgerDatasetQuery } from '../model/useLedgerDataset';
import { DataGridRow, GRID_COLUMNS } from './DataGridRow';
import { DataGridSummaryBar } from './DataGridSummaryBar';

const ROW_HEIGHT = 58;

/**
 * OPTIMIZED DATA GRID CONTAINER:
 * Applies Assignment 2 Tasks 2 & 3 optimizations:
 * 1. List virtualization (@tanstack/react-virtual) — mounts ~18 visible rows instead of 2,500.
 * 2. Two-stage useMemo — precomputes record metrics once and memoizes filtering/sorting/KPIs.
 * 3. React.memo + useCallback — zero wasted row/KPI re-renders on unrelated state updates.
 * 4. Debounced search input (useDebounce).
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

  const debouncedSearch = useDebounce(search, 200);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const telemetryRef = useRef({
    commits: 0,
    lastDurationMs: 0,
    totalDurationMs: 0,
    lastRowRenders: 0,
    totalRowRenders: 0,
  });
  const telemetryBannerRef = useRef<HTMLDivElement | null>(null);

  const records = ledgerQuery.data?.items;

  perfTracker.markRenderStart();

  // Stage 1 memoization: expensive per-record risk & efficiency scoring runs ONLY when data changes
  const enrichedRecords = useMemo(
    () => (records ? records.map(computeRecordMetrics) : []),
    [records],
  );

  // Stage 2 memoization: filtering, sorting, and KPI aggregation run ONLY when filter/sort deps change
  const { rows, summary } = useMemo(
    () =>
      filterSortAndAggregate(enrichedRecords, {
        search: debouncedSearch,
        status: statusFilter,
        priority: priorityFilter,
        projectCode: projectFilter,
        sortField,
        sortDirection,
      }),
    [
      enrichedRecords,
      debouncedSearch,
      statusFilter,
      priorityFilter,
      projectFilter,
      sortField,
      sortDirection,
    ],
  );

  const projectCodes = useMemo(
    () =>
      Array.from(
        new Set(enrichedRecords.map((record) => record.project.code)),
      ).sort(),
    [enrichedRecords],
  );

  // Stable callback reference prevents React.memo invalidation on DataGridRow
  const handleToggleSelect = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleClearSelection = useCallback(() => {
    setSelectedIds(new Set());
  }, []);

  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollContainerRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 6,
  });

  const virtualItems = rowVirtualizer.getVirtualItems();
  const hasRecords = enrichedRecords.length > 0;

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
      const mountedRows = document.querySelectorAll(
        '[data-testid="virtual-row"]',
      ).length;
      telemetryBannerRef.current.textContent = `Mode: Optimized (Memo + Virtualized) | Commits: ${telemetryRef.current.commits} | Last Commit: ${telemetryRef.current.lastDurationMs} ms | Cumulative: ${telemetryRef.current.totalDurationMs} ms | Last Row Renders: ${telemetryRef.current.lastRowRenders} | Mounted Rows: ${mountedRows} | DOM Nodes: ${domNodes.toLocaleString()}`;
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
              label="Optimized (Memo + Virtualized)"
              size="small"
              color="success"
              variant="outlined"
              sx={{ fontWeight: 600 }}
            />
          </Stack>
          <Typography variant="body2" color="text.secondary">
            Virtualized ledger processing {enrichedRecords.length.toLocaleString()} live
            PostgreSQL records with memoized analytics and stable callbacks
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
            <Button variant="text" size="small" onClick={handleClearSelection}>
              Clear Selected ({selectedIds.size})
            </Button>
          ) : null}
        </Stack>
      </Stack>

      {/* Live Performance Telemetry Bar */}
      <Card sx={{ bgcolor: '#F8FAFC' }}>
        <CardContent sx={{ py: 1.25, px: 2, '&:last-child': { pb: 1.25 } }}>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <SpeedIcon fontSize="small" color="success" />
            <Typography
              ref={telemetryBannerRef}
              data-testid="perf-telemetry"
              variant="caption"
              sx={{ fontFamily: 'Consolas, monospace', color: 'text.primary' }}
            >
              Mode: Optimized (Memo + Virtualized) | Waiting for initial render...
            </Typography>
          </Stack>
        </CardContent>
      </Card>

      {/* Memoized Summary KPI Cards */}
      <DataGridSummaryBar summary={summary} />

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

      {/* Virtualized Data Grid */}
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
          <Card sx={{ overflow: 'hidden' }}>
            <Box sx={{ overflowX: 'auto' }}>
              <Box sx={{ minWidth: 960 }}>
                {/* Sticky Header Row */}
                <Box
                  role="row"
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: GRID_COLUMNS,
                    alignItems: 'center',
                    bgcolor: '#F8FAFC',
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                    py: 1.25,
                    px: 0.5,
                    '& > div': {
                      fontWeight: 700,
                      fontSize: '0.73rem',
                      textTransform: 'uppercase',
                      color: 'text.secondary',
                      letterSpacing: '0.03em',
                    },
                  }}
                >
                  <Box />
                  <Box>Task Record</Box>
                  <Box>Project</Box>
                  <Box>Status</Box>
                  <Box>Priority</Box>
                  <Box sx={{ textAlign: 'right', pr: 1.5 }}>Hours</Box>
                  <Box sx={{ textAlign: 'right', pr: 1.5 }}>Cost</Box>
                  <Box sx={{ textAlign: 'right', pr: 1 }}>Risk</Box>
                  <Box sx={{ textAlign: 'right', pr: 1.5 }}>Due Date</Box>
                </Box>

                {/* Virtualized Scroll Viewport */}
                <Box
                  ref={scrollContainerRef}
                  role="rowgroup"
                  sx={{
                    height: 540,
                    overflowY: 'auto',
                    position: 'relative',
                  }}
                >
                  {rows.length === 0 ? (
                    <Box sx={{ py: 8, textAlign: 'center' }}>
                      <Typography variant="body2" color="text.secondary">
                        No records match your current filters.
                      </Typography>
                    </Box>
                  ) : (
                    <Box
                      sx={{
                        height: rowVirtualizer.getTotalSize(),
                        width: '100%',
                        position: 'relative',
                      }}
                    >
                      {virtualItems.map((virtualRow) => {
                        const record = rows[virtualRow.index];
                        return (
                          <DataGridRow
                            key={record.id}
                            record={record}
                            isSelected={selectedIds.has(record.id)}
                            isHighlighted={
                              highlightCritical && record.priority === 'CRITICAL'
                            }
                            offsetTop={virtualRow.start}
                            height={virtualRow.size}
                            onToggleSelect={handleToggleSelect}
                          />
                        );
                      })}
                    </Box>
                  )}
                </Box>
              </Box>
            </Box>
          </Card>
        </Profiler>
      )}
    </Stack>
  );
}
