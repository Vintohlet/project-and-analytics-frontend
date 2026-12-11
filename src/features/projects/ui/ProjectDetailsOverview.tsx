import { useState } from 'react';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  LinearProgress,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { getApiErrorMessage } from '@/shared/api/httpClient';
import { formatCurrency, formatDate } from '@/shared/lib/formatters';
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog';
import { ErrorState } from '@/shared/ui/ErrorState';
import { ProjectStatusChip } from '@/shared/ui/StatusChips';
import {
  useDeleteProjectMutation,
  useProjectQuery,
  useUpdateProjectMutation,
} from '../model/useProjects';
import { ProjectFormDialog } from './ProjectFormDialog';

interface ProjectDetailsOverviewProps {
  projectId: string;
}

export function ProjectDetailsOverview({
  projectId,
}: ProjectDetailsOverviewProps) {
  const navigate = useNavigate();
  const projectQuery = useProjectQuery(projectId);
  const updateMutation = useUpdateProjectMutation();
  const deleteMutation = useDeleteProjectMutation();

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  if (projectQuery.isLoading) {
    return <Skeleton variant="rounded" height={220} sx={{ borderRadius: 3 }} />;
  }

  if (projectQuery.isError || !projectQuery.data) {
    return (
      <ErrorState
        title="Unable to load project"
        message={getApiErrorMessage(projectQuery.error, 'Project not found.')}
        onRetry={() => {
          void projectQuery.refetch();
        }}
      />
    );
  }

  const project = projectQuery.data;
  const { stats } = project;
  const budgetPct =
    project.budget > 0
      ? Math.min(100, Math.round((stats.spent / project.budget) * 100))
      : 0;

  return (
    <Stack spacing={2.5}>
      <Box>
        <Button
          size="small"
          color="secondary"
          startIcon={<ArrowBackIcon fontSize="small" />}
          onClick={() => navigate('/projects')}
        >
          Back to Projects
        </Button>
      </Box>

      <Card>
        <CardContent sx={{ p: 3 }}>
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={2}
            sx={{
              justifyContent: 'space-between',
              alignItems: { xs: 'flex-start', md: 'center' },
              mb: 2,
            }}
          >
            <Stack spacing={1}>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                <Chip
                  label={project.code}
                  size="small"
                  variant="outlined"
                  sx={{ fontWeight: 700 }}
                />
                <ProjectStatusChip status={project.status} />
                {project.startDate || project.endDate ? (
                  <Typography variant="caption" color="text.secondary">
                    {formatDate(project.startDate)} — {formatDate(project.endDate)}
                  </Typography>
                ) : (
                  <Typography variant="caption" color="text.secondary">
                    No schedule set
                  </Typography>
                )}
              </Stack>
              <Typography variant="h5">{project.name}</Typography>
              <Typography variant="body2" color="text.secondary">
                {project.description || 'No project description provided.'}
              </Typography>
            </Stack>

            <Stack direction="row" spacing={1} sx={{ flexShrink: 0 }}>
              <Button
                variant="outlined"
                color="secondary"
                startIcon={<EditOutlinedIcon fontSize="small" />}
                onClick={() => {
                  updateMutation.reset();
                  setEditOpen(true);
                }}
              >
                Edit
              </Button>
              <Button
                variant="outlined"
                color="error"
                startIcon={<DeleteOutlinedIcon fontSize="small" />}
                onClick={() => setDeleteOpen(true)}
              >
                Delete
              </Button>
            </Stack>
          </Stack>

          <Box
            sx={{
              display: 'grid',
              gap: 2,
              pt: 2,
              borderTop: '1px solid',
              borderColor: 'divider',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
            }}
          >
            <Box>
              <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 0.75 }}>
                <Typography variant="caption" color="text.secondary">
                  Completion ({stats.completedTaskCount}/{stats.taskCount} tasks)
                </Typography>
                <Typography variant="caption" sx={{ fontWeight: 700 }}>
                  {stats.progress}%
                </Typography>
              </Stack>
              <LinearProgress
                variant="determinate"
                value={stats.progress}
                sx={{
                  height: 7,
                  borderRadius: 99,
                  bgcolor: '#F1F5F9',
                  '& .MuiLinearProgress-bar': {
                    borderRadius: 99,
                    bgcolor: stats.progress === 100 ? '#16A34A' : '#2563EB',
                  },
                }}
              />
            </Box>

            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                Budget Spent ({budgetPct}%)
              </Typography>
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                {formatCurrency(stats.spent)} / {formatCurrency(project.budget)}
              </Typography>
            </Box>

            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                Total Logged Hours
              </Typography>
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                {stats.totalLoggedHours}h
              </Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {editOpen ? (
        <ProjectFormDialog
          key={project.id}
          open={editOpen}
          initialProject={project}
          isSubmitting={updateMutation.isPending}
          errorMessage={
            updateMutation.isError
              ? getApiErrorMessage(updateMutation.error)
              : null
          }
          onClose={() => setEditOpen(false)}
          onSubmitCreate={() => {}}
          onSubmitUpdate={(id, payload) => {
            updateMutation.mutate(
              { id, payload },
              {
                onSuccess: () => setEditOpen(false),
              },
            );
          }}
        />
      ) : null}

      <ConfirmDialog
        open={deleteOpen}
        title={`Delete project ${project.code}?`}
        description={`This will permanently delete "${project.name}" and all of its tasks.`}
        confirmLabel="Delete Project"
        isLoading={deleteMutation.isPending}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => {
          deleteMutation.mutate(project.id, {
            onSuccess: () => navigate('/projects', { replace: true }),
          });
        }}
      />
    </Stack>
  );
}
