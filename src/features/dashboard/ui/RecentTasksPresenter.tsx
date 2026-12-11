import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { formatDate } from '@/shared/lib/formatters';
import { TaskPriorityChip, TaskStatusChip } from '@/shared/ui/StatusChips';
import type { RecentTaskItem } from '../model/types';

interface RecentTasksPresenterProps {
  tasks: RecentTaskItem[];
  compactMode: boolean;
  onOpenProject: (projectId: string) => void;
  onViewAllTasks: () => void;
}

export function RecentTasksPresenter({
  tasks,
  compactMode,
  onOpenProject,
  onViewAllTasks,
}: RecentTasksPresenterProps) {
  return (
    <Card>
      <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2 } }}>
        <Stack
          direction="row"
          sx={{
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 2,
            gap: 2,
          }}
        >
          <Box>
            <Typography variant="h6">Recent Tasks</Typography>
            <Typography variant="body2" color="text.secondary">
              Latest updated items across your projects
            </Typography>
          </Box>
          <Button
            size="small"
            endIcon={<ArrowForwardIcon fontSize="small" />}
            onClick={onViewAllTasks}
          >
            View all tasks
          </Button>
        </Stack>

        {tasks.length === 0 ? (
          <Box sx={{ py: 4, textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              No recent tasks to display.
            </Typography>
          </Box>
        ) : (
          <TableContainer>
            <Table size={compactMode ? 'small' : 'medium'}>
              <TableHead>
                <TableRow
                  sx={{
                    '& th': {
                      color: 'text.secondary',
                      fontWeight: 600,
                      fontSize: '0.78rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.03em',
                      borderColor: 'divider',
                    },
                  }}
                >
                  <TableCell>Task</TableCell>
                  <TableCell>Project</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Priority</TableCell>
                  <TableCell align="right">Hours</TableCell>
                  <TableCell align="right">Updated</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {tasks.map((task) => (
                  <TableRow
                    key={task.id}
                    hover
                    sx={{ '&:last-child td': { borderBottom: 0 } }}
                  >
                    <TableCell sx={{ maxWidth: 340 }}>
                      <Typography variant="body2" sx={{ fontWeight: 500 }} noWrap>
                        {task.title}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={task.project.code}
                        size="small"
                        variant="outlined"
                        clickable
                        onClick={() => onOpenProject(task.project.id)}
                        sx={{ fontWeight: 600, fontSize: '0.75rem' }}
                      />
                    </TableCell>
                    <TableCell>
                      <TaskStatusChip status={task.status} />
                    </TableCell>
                    <TableCell>
                      <TaskPriorityChip priority={task.priority} />
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" color="text.secondary">
                        {task.loggedHours}h / {task.estimatedHours}h
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" color="text.secondary">
                        {formatDate(task.updatedAt)}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </CardContent>
    </Card>
  );
}
