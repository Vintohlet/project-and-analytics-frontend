import { memo } from 'react';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Chip,
  Divider,
  IconButton,
  LinearProgress,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import { formatCurrency } from '@/shared/lib/formatters';
import { ProjectStatusChip } from '@/shared/ui/StatusChips';
import type { ProjectItem } from '../model/types';

interface ProjectCardPresenterProps {
  project: ProjectItem;
  onOpen: (id: string) => void;
  onEdit: (project: ProjectItem) => void;
  onDelete: (project: ProjectItem) => void;
}

export const ProjectCardPresenter = memo(function ProjectCardPresenter({
  project,
  onOpen,
  onEdit,
  onDelete,
}: ProjectCardPresenterProps) {
  const { stats } = project;
  const budgetPct =
    project.budget > 0
      ? Math.min(100, Math.round((stats.spent / project.budget) * 100))
      : 0;

  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
        '&:hover': {
          borderColor: 'primary.light',
          boxShadow: '0 6px 20px rgba(15, 23, 42, 0.06)',
        },
      }}
    >
      <CardContent sx={{ p: 2.5, flexGrow: 1 }}>
        <Stack
          direction="row"
          sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}
        >
          <Chip
            label={project.code}
            size="small"
            variant="outlined"
            sx={{ fontWeight: 700, fontSize: '0.75rem' }}
          />
          <ProjectStatusChip status={project.status} />
        </Stack>

        <Typography
          variant="h6"
          onClick={() => onOpen(project.id)}
          sx={{
            mb: 0.75,
            cursor: 'pointer',
            '&:hover': { color: 'primary.main' },
          }}
        >
          {project.name}
        </Typography>

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            mb: 2.5,
            minHeight: 40,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {project.description || 'No project description provided.'}
        </Typography>

        <Stack spacing={1.5}>
          <Box>
            <Stack
              direction="row"
              sx={{ justifyContent: 'space-between', mb: 0.5 }}
            >
              <Typography variant="caption" color="text.secondary">
                Completion ({stats.completedTaskCount}/{stats.taskCount} tasks)
              </Typography>
              <Typography variant="caption" sx={{ fontWeight: 600 }}>
                {stats.progress}%
              </Typography>
            </Stack>
            <LinearProgress
              variant="determinate"
              value={stats.progress}
              sx={{
                height: 6,
                borderRadius: 99,
                bgcolor: '#F1F5F9',
                '& .MuiLinearProgress-bar': {
                  borderRadius: 99,
                  bgcolor: stats.progress === 100 ? '#16A34A' : '#2563EB',
                },
              }}
            />
          </Box>

          <Stack
            direction="row"
            sx={{ justifyContent: 'space-between', alignItems: 'center' }}
          >
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                Budget Used ({budgetPct}%)
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {formatCurrency(stats.spent)} / {formatCurrency(project.budget)}
              </Typography>
            </Box>
            <Box sx={{ textAlign: 'right' }}>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                Logged Hours
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {stats.totalLoggedHours}h
              </Typography>
            </Box>
          </Stack>
        </Stack>
      </CardContent>

      <Divider />

      <CardActions sx={{ px: 2, py: 1.25, justifyContent: 'space-between' }}>
        <Button
          size="small"
          endIcon={<OpenInNewIcon fontSize="small" />}
          onClick={() => onOpen(project.id)}
        >
          Open Details
        </Button>

        <Stack direction="row" spacing={0.5}>
          <Tooltip title="Edit project">
            <IconButton
              size="small"
              aria-label={`Edit ${project.code}`}
              onClick={() => onEdit(project)}
            >
              <EditOutlinedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete project">
            <IconButton
              size="small"
              color="error"
              aria-label={`Delete ${project.code}`}
              onClick={() => onDelete(project)}
            >
              <DeleteOutlinedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Stack>
      </CardActions>
    </Card>
  );
});
