import { lazy, Suspense } from 'react';
import RefreshIcon from '@mui/icons-material/Refresh';
import {
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/app/store/hooks';
import { setSelectedDashboardProjectId } from '@/app/store/slices/uiSlice';
import { getApiErrorMessage } from '@/shared/api/httpClient';
import { ErrorState } from '@/shared/ui/ErrorState';
import {
  useDashboardProjectOptionsQuery,
  useDashboardQuery,
} from '../model/useDashboard';
import { KpiCardsPresenter } from './KpiCardsPresenter';
import { RecentTasksPresenter } from './RecentTasksPresenter';

const ActivityTimelineChartPresenter = lazy(() =>
  import('./ActivityTimelineChartPresenter').then((m) => ({
    default: m.ActivityTimelineChartPresenter,
  })),
);
const BudgetByProjectChartPresenter = lazy(() =>
  import('./BudgetByProjectChartPresenter').then((m) => ({
    default: m.BudgetByProjectChartPresenter,
  })),
);
const TasksByPriorityChartPresenter = lazy(() =>
  import('./TasksByPriorityChartPresenter').then((m) => ({
    default: m.TasksByPriorityChartPresenter,
  })),
);
const TasksByStatusChartPresenter = lazy(() =>
  import('./TasksByStatusChartPresenter').then((m) => ({
    default: m.TasksByStatusChartPresenter,
  })),
);

function DashboardSkeleton() {
  return (
    <Stack spacing={3}>
      <Box
        sx={{
          display: 'grid',
          gap: 2.5,
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, 1fr)',
            lg: 'repeat(4, 1fr)',
          },
        }}
      >
        {[0, 1, 2, 3].map((item) => (
          <Skeleton key={item} variant="rounded" height={148} sx={{ borderRadius: 3 }} />
        ))}
      </Box>
      <Box
        sx={{
          display: 'grid',
          gap: 2.5,
          gridTemplateColumns: { xs: '1fr', lg: '2fr 1fr' },
        }}
      >
        <Skeleton variant="rounded" height={370} sx={{ borderRadius: 3 }} />
        <Skeleton variant="rounded" height={370} sx={{ borderRadius: 3 }} />
      </Box>
      <Box
        sx={{
          display: 'grid',
          gap: 2.5,
          gridTemplateColumns: { xs: '1fr', lg: '3fr 2fr' },
        }}
      >
        <Skeleton variant="rounded" height={340} sx={{ borderRadius: 3 }} />
        <Skeleton variant="rounded" height={340} sx={{ borderRadius: 3 }} />
      </Box>
    </Stack>
  );
}

export function DashboardContainer() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const selectedProjectId = useAppSelector(
    (state) => state.ui.selectedDashboardProjectId,
  );
  const compactMode = useAppSelector((state) => state.ui.compactMode);

  const dashboardQuery = useDashboardQuery(selectedProjectId);
  const projectOptionsQuery = useDashboardProjectOptionsQuery();

  const projectOptions = projectOptionsQuery.data ?? [];

  return (
    <Stack spacing={3}>
      {/* Filter & Actions Bar */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{
          justifyContent: 'space-between',
          alignItems: { xs: 'stretch', sm: 'center' },
        }}
      >
        <Box>
          <Typography variant="h5" color="text.primary">
            Workspace Overview
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Real-time project progress, budget utilization, and task analytics
          </Typography>
        </Box>

        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
          <FormControl
            size="small"
            sx={{
              minWidth: { xs: 0, sm: 230 },
              flexGrow: { xs: 1, sm: 0 },
              bgcolor: 'background.paper',
            }}
          >
            <InputLabel id="dashboard-project-filter-label">Project Scope</InputLabel>
            <Select
              labelId="dashboard-project-filter-label"
              label="Project Scope"
              value={selectedProjectId ?? 'all'}
              onChange={(event) => {
                const value = event.target.value;
                dispatch(
                  setSelectedDashboardProjectId(value === 'all' ? null : value),
                );
              }}
            >
              <MenuItem value="all">All Projects</MenuItem>
              {projectOptions.map((project) => (
                <MenuItem key={project.id} value={project.id}>
                  {project.code} — {project.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <Button
            variant="outlined"
            color="secondary"
            startIcon={<RefreshIcon />}
            disabled={dashboardQuery.isFetching}
            onClick={() => {
              void dashboardQuery.refetch();
            }}
            sx={{ bgcolor: 'background.paper', height: 40, flexShrink: 0 }}
          >
            Refresh
          </Button>
        </Stack>
      </Stack>

      {dashboardQuery.isLoading ? (
        <DashboardSkeleton />
      ) : dashboardQuery.isError ? (
        <ErrorState
          title="Unable to load dashboard analytics"
          message={getApiErrorMessage(dashboardQuery.error)}
          onRetry={() => {
            void dashboardQuery.refetch();
          }}
        />
      ) : dashboardQuery.data ? (
        <Stack spacing={2.5}>
          <KpiCardsPresenter summary={dashboardQuery.data.summary} />

          <Box
            sx={{
              display: 'grid',
              gap: 2.5,
              gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 2fr) minmax(0, 1fr)' },
            }}
          >
            <Suspense fallback={<Skeleton variant="rounded" height={370} sx={{ borderRadius: 3 }} />}>
              <ActivityTimelineChartPresenter
                data={dashboardQuery.data.activityTimeline}
              />
            </Suspense>
            <Suspense fallback={<Skeleton variant="rounded" height={370} sx={{ borderRadius: 3 }} />}>
              <TasksByStatusChartPresenter
                data={dashboardQuery.data.tasksByStatus}
                totalTasks={dashboardQuery.data.summary.totalTasks}
              />
            </Suspense>
          </Box>

          <Box
            sx={{
              display: 'grid',
              gap: 2.5,
              gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 3fr) minmax(0, 2fr)' },
            }}
          >
            <Suspense fallback={<Skeleton variant="rounded" height={340} sx={{ borderRadius: 3 }} />}>
              <BudgetByProjectChartPresenter
                data={dashboardQuery.data.budgetByProject}
              />
            </Suspense>
            <Suspense fallback={<Skeleton variant="rounded" height={340} sx={{ borderRadius: 3 }} />}>
              <TasksByPriorityChartPresenter
                data={dashboardQuery.data.tasksByPriority}
              />
            </Suspense>
          </Box>

          <RecentTasksPresenter
            tasks={dashboardQuery.data.recentTasks}
            compactMode={compactMode}
            onOpenProject={(projectId) => navigate(`/projects/${projectId}`)}
            onViewAllTasks={() => navigate('/tasks')}
          />
        </Stack>
      ) : null}
    </Stack>
  );
}
