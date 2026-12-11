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
import { getApiErrorMessage } from '@/shared/api/httpClient';
import { useDebounce } from '@/shared/hooks/useDebounce';
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog';
import { ErrorState } from '@/shared/ui/ErrorState';
import type { ProjectStatus } from '@/shared/ui/StatusChips';
import type { ProjectItem } from '../model/types';
import {
  useCreateProjectMutation,
  useDeleteProjectMutation,
  useProjectsQuery,
  useUpdateProjectMutation,
} from '../model/useProjects';
import { ProjectCardPresenter } from './ProjectCardPresenter';
import { ProjectFormDialog } from './ProjectFormDialog';

export function ProjectsListContainer() {
  const navigate = useNavigate();

  const [searchInput, setSearchInput] = useState('');
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | ''>('');
  const debouncedSearch = useDebounce(searchInput, 300);

  const [formOpen, setFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(
    null,
  );
  const [deletingProject, setDeletingProject] = useState<ProjectItem | null>(
    null,
  );

  const projectsQuery = useProjectsQuery({
    status: statusFilter,
    search: debouncedSearch,
  });

  const createMutation = useCreateProjectMutation();
  const updateMutation = useUpdateProjectMutation();
  const deleteMutation = useDeleteProjectMutation();

  const handleOpenCreate = () => {
    createMutation.reset();
    updateMutation.reset();
    setEditingProject(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (project: ProjectItem) => {
    createMutation.reset();
    updateMutation.reset();
    setEditingProject(project);
    setFormOpen(true);
  };

  const handleCloseForm = () => {
    setFormOpen(false);
    setEditingProject(null);
  };

  const projects = projectsQuery.data?.items ?? [];

  const formError = createMutation.isError
    ? getApiErrorMessage(createMutation.error)
    : updateMutation.isError
      ? getApiErrorMessage(updateMutation.error)
      : null;

  return (
    <Stack spacing={3}>
      {/* Header & Controls */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{
          justifyContent: 'space-between',
          alignItems: { xs: 'stretch', sm: 'center' },
        }}
      >
        <Box>
          <Typography variant="h5">Projects</Typography>
          <Typography variant="body2" color="text.secondary">
            Manage workspace initiatives, budgets, and delivery progress
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleOpenCreate}
          sx={{ alignSelf: { xs: 'stretch', sm: 'center' } }}
        >
          New Project
        </Button>
      </Stack>

      {/* Filters */}
      <Card>
        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField
              placeholder="Search by project name, code, or description..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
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

            <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 190 } }}>
              <InputLabel id="projects-status-filter-label">Status</InputLabel>
              <Select
                labelId="projects-status-filter-label"
                label="Status"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as ProjectStatus | '')
                }
              >
                <MenuItem value="">All Statuses</MenuItem>
                <MenuItem value="PLANNING">Planning</MenuItem>
                <MenuItem value="ACTIVE">Active</MenuItem>
                <MenuItem value="ON_HOLD">On Hold</MenuItem>
                <MenuItem value="COMPLETED">Completed</MenuItem>
                <MenuItem value="ARCHIVED">Archived</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </CardContent>
      </Card>

      {/* Content Grid */}
      {projectsQuery.isLoading ? (
        <Box
          sx={{
            display: 'grid',
            gap: 2.5,
            gridTemplateColumns: {
              xs: '1fr',
              md: 'repeat(2, minmax(0, 1fr))',
              xl: 'repeat(3, minmax(0, 1fr))',
            },
          }}
        >
          {[0, 1, 2, 3].map((item) => (
            <Skeleton key={item} variant="rounded" height={260} sx={{ borderRadius: 3 }} />
          ))}
        </Box>
      ) : projectsQuery.isError ? (
        <ErrorState
          title="Unable to load projects"
          message={getApiErrorMessage(projectsQuery.error)}
          onRetry={() => {
            void projectsQuery.refetch();
          }}
        />
      ) : projects.length === 0 ? (
        <Card>
          <CardContent sx={{ py: 6, textAlign: 'center' }}>
            <Typography variant="h6" gutterBottom>
              No projects found
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {searchInput || statusFilter
                ? 'Try adjusting your search query or status filter.'
                : 'Get started by creating your first project.'}
            </Typography>
            {searchInput || statusFilter ? (
              <Button
                variant="outlined"
                onClick={() => {
                  setSearchInput('');
                  setStatusFilter('');
                }}
              >
                Clear Filters
              </Button>
            ) : (
              <Button variant="contained" startIcon={<AddIcon />} onClick={handleOpenCreate}>
                New Project
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <Box
          sx={{
            display: 'grid',
            gap: 2.5,
            gridTemplateColumns: {
              xs: '1fr',
              md: 'repeat(2, minmax(0, 1fr))',
              xl: 'repeat(3, minmax(0, 1fr))',
            },
          }}
        >
          {projects.map((project) => (
            <ProjectCardPresenter
              key={project.id}
              project={project}
              onOpen={(id) => navigate(`/projects/${id}`)}
              onEdit={handleOpenEdit}
              onDelete={setDeletingProject}
            />
          ))}
        </Box>
      )}

      {/* Create / Edit Modal */}
      {formOpen ? (
        <ProjectFormDialog
          key={editingProject?.id ?? 'create'}
          open={formOpen}
          initialProject={editingProject}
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
        open={Boolean(deletingProject)}
        title={`Delete project ${deletingProject?.code ?? ''}?`}
        description={`This will permanently remove "${deletingProject?.name ?? ''}" and all of its associated tasks.`}
        confirmLabel="Delete Project"
        isLoading={deleteMutation.isPending}
        onClose={() => setDeletingProject(null)}
        onConfirm={() => {
          if (!deletingProject) return;
          deleteMutation.mutate(deletingProject.id, {
            onSuccess: () => setDeletingProject(null),
          });
        }}
      />
    </Stack>
  );
}
