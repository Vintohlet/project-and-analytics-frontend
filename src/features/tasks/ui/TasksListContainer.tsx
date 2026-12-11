import { useState } from 'react';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import {
  Box,
  Button,
  Card,
  CardContent,
  FormControl,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAppSelector } from '@/app/store/hooks';
import { getApiErrorMessage } from '@/shared/api/httpClient';
import { useDebounce } from '@/shared/hooks/useDebounce';
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog';
import { ErrorState } from '@/shared/ui/ErrorState';
import type { TaskPriority, TaskStatus } from '@/shared/ui/StatusChips';
import type { TaskItem } from '../model/types';
import {
  useCreateTaskMutation,
  useDeleteTaskMutation,
  useTaskProjectOptionsQuery,
  useTasksQuery,
  useUpdateTaskMutation,
} from '../model/useTasks';
import { TaskFormDialog } from './TaskFormDialog';
import { TasksTablePresenter } from './TasksTablePresenter';

interface TasksListContainerProps {
  fixedProjectId?: string;
  heading?: string;
  subtitle?: string;
}

export function TasksListContainer({
  fixedProjectId,
  heading = 'Tasks',
  subtitle = 'Track deliverables, update workflow statuses inline, and log effort',
}: TasksListContainerProps) {
  const navigate = useNavigate();
  const compactMode = useAppSelector((state) => state.ui.compactMode);

  const [searchInput, setSearchInput] = useState('');
  const [projectFilter, setProjectFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<TaskStatus | ''>('');
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | ''>('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);
  const [deletingTask, setDeletingTask] = useState<TaskItem | null>(null);
  const [updatingTaskId, setUpdatingTaskId] = useState<string | null>(null);

  const debouncedSearch = useDebounce(searchInput, 300);
  const activeProjectId = fixedProjectId ?? (projectFilter || undefined);

  const tasksQuery = useTasksQuery({
    projectId: activeProjectId,
    status: statusFilter,
    priority: priorityFilter,
    search: debouncedSearch,
    page,
    limit,
  });

  const projectOptionsQuery = useTaskProjectOptionsQuery(!fixedProjectId);
  const projectOptions = projectOptionsQuery.data ?? [];

  const createMutation = useCreateTaskMutation();
  const updateMutation = useUpdateTaskMutation();
  const deleteMutation = useDeleteTaskMutation();

  const handleOpenCreate = () => {
    createMutation.reset();
    updateMutation.reset();
    setEditingTask(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (task: TaskItem) => {
    createMutation.reset();
    updateMutation.reset();
    setEditingTask(task);
    setFormOpen(true);
  };

  const handleCloseForm = () => {
    setFormOpen(false);
    setEditingTask(null);
  };

  const handleInlineStatusChange = (task: TaskItem, nextStatus: TaskStatus) => {
    if (task.status === nextStatus) return;
    setUpdatingTaskId(task.id);
    updateMutation.mutate(
      { id: task.id, payload: { status: nextStatus } },
      {
        onSettled: () => setUpdatingTaskId(null),
      },
    );
  };

  const tasks = tasksQuery.data?.items ?? [];
  const total = tasksQuery.data?.meta.total ?? 0;

  const hasFilters = Boolean(
    searchInput || (!fixedProjectId && projectFilter) || statusFilter || priorityFilter,
  );

  const formError = createMutation.isError
    ? getApiErrorMessage(createMutation.error)
    : updateMutation.isError
      ? getApiErrorMessage(updateMutation.error)
      : null;

  return (
    <Stack spacing={2.5}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{
          justifyContent: 'space-between',
          alignItems: { xs: 'stretch', sm: 'center' },
        }}
      >
        <Box>
          <Typography variant={fixedProjectId ? 'h6' : 'h5'}>
            {heading}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {subtitle}
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleOpenCreate}
          disabled={!fixedProjectId && projectOptions.length === 0}
          sx={{ alignSelf: { xs: 'stretch', sm: 'center' } }}
        >
          New Task
        </Button>
      </Stack>

      {/* Filters */}
      <Card>
        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5}>
            <TextField
              placeholder="Search tasks by title or description..."
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setPage(1);
              }}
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

            {!fixedProjectId ? (
              <FormControl size="small" sx={{ minWidth: { xs: '100%', md: 190 } }}>
                <InputLabel id="tasks-project-filter-label">Project</InputLabel>
                <Select
                  labelId="tasks-project-filter-label"
                  label="Project"
                  value={projectFilter}
                  onChange={(e) => {
                    setProjectFilter(e.target.value);
                    setPage(1);
                  }}
                >
                  <MenuItem value="">All Projects</MenuItem>
                  {projectOptions.map((project) => (
                    <MenuItem key={project.id} value={project.id}>
                      {project.code} — {project.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            ) : null}

            <FormControl size="small" sx={{ minWidth: { xs: '100%', md: 155 } }}>
              <InputLabel id="tasks-status-filter-label">Status</InputLabel>
              <Select
                labelId="tasks-status-filter-label"
                label="Status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value as TaskStatus | '');
                  setPage(1);
                }}
              >
                <MenuItem value="">All Statuses</MenuItem>
                <MenuItem value="TODO">To Do</MenuItem>
                <MenuItem value="IN_PROGRESS">In Progress</MenuItem>
                <MenuItem value="IN_REVIEW">In Review</MenuItem>
                <MenuItem value="DONE">Done</MenuItem>
                <MenuItem value="BLOCKED">Blocked</MenuItem>
              </Select>
            </FormControl>

            <FormControl size="small" sx={{ minWidth: { xs: '100%', md: 150 } }}>
              <InputLabel id="tasks-priority-filter-label">Priority</InputLabel>
              <Select
                labelId="tasks-priority-filter-label"
                label="Priority"
                value={priorityFilter}
                onChange={(e) => {
                  setPriorityFilter(e.target.value as TaskPriority | '');
                  setPage(1);
                }}
              >
                <MenuItem value="">All Priorities</MenuItem>
                <MenuItem value="LOW">Low</MenuItem>
                <MenuItem value="MEDIUM">Medium</MenuItem>
                <MenuItem value="HIGH">High</MenuItem>
                <MenuItem value="CRITICAL">Critical</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </CardContent>
      </Card>

      {/* Table / States */}
      {tasksQuery.isLoading ? (
        <Skeleton variant="rounded" height={360} sx={{ borderRadius: 3 }} />
      ) : tasksQuery.isError ? (
        <ErrorState
          title="Unable to load tasks"
          message={getApiErrorMessage(tasksQuery.error)}
          onRetry={() => {
            void tasksQuery.refetch();
          }}
        />
      ) : tasks.length === 0 ? (
        <Card>
          <CardContent sx={{ py: 6, textAlign: 'center' }}>
            <Typography variant="h6" gutterBottom>
              No tasks found
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {hasFilters
                ? 'Try clearing or adjusting your active filters.'
                : 'Add your first task to start tracking work.'}
            </Typography>
            {hasFilters ? (
              <Button
                variant="outlined"
                onClick={() => {
                  setSearchInput('');
                  setProjectFilter('');
                  setStatusFilter('');
                  setPriorityFilter('');
                  setPage(1);
                }}
              >
                Clear Filters
              </Button>
            ) : (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={handleOpenCreate}
              >
                New Task
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <TasksTablePresenter
          tasks={tasks}
          total={total}
          page={page}
          rowsPerPage={limit}
          showProjectColumn={!fixedProjectId}
          compactMode={compactMode}
          updatingTaskId={updatingTaskId}
          onPageChange={setPage}
          onRowsPerPageChange={(nextLimit) => {
            setLimit(nextLimit);
            setPage(1);
          }}
          onOpenProject={(projectId) => navigate(`/projects/${projectId}`)}
          onInlineStatusChange={handleInlineStatusChange}
          onEdit={handleOpenEdit}
          onDelete={setDeletingTask}
        />
      )}

      {/* Create / Edit Modal */}
      {formOpen ? (
        <TaskFormDialog
          key={editingTask?.id ?? `create-${fixedProjectId ?? 'any'}`}
          open={formOpen}
          initialTask={editingTask}
          fixedProjectId={fixedProjectId}
          projectOptions={projectOptions}
          isSubmitting={createMutation.isPending || updateMutation.isPending}
          errorMessage={formError}
          onClose={handleCloseForm}
          onSubmitCreate={(payload) => {
            createMutation.mutate(payload, {
              onSuccess: () => handleCloseForm(),
            });
          }}
          onSubmitUpdate={(id, payload) => {
            updateMutation.mutate(
              { id, payload },
              {
                onSuccess: () => handleCloseForm(),
              },
            );
          }}
        />
      ) : null}

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deletingTask)}
        title="Delete task?"
        description={`Are you sure you want to permanently delete "${deletingTask?.title ?? ''}"?`}
        confirmLabel="Delete Task"
        isLoading={deleteMutation.isPending}
        onClose={() => setDeletingTask(null)}
        onConfirm={() => {
          if (!deletingTask) return;
          deleteMutation.mutate(deletingTask.id, {
            onSuccess: () => setDeletingTask(null),
          });
        }}
      />
    </Stack>
  );
}
