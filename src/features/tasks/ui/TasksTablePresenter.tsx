import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import {
  Box,
  Card,
  Chip,
  IconButton,
  MenuItem,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Tooltip,
  Typography,
} from '@mui/material';
import { formatCurrency, formatDate } from '@/shared/lib/formatters';
import { TaskPriorityChip, type TaskStatus } from '@/shared/ui/StatusChips';
import type { TaskItem } from '../model/types';

const STATUS_OPTIONS: Array<{ value: TaskStatus; label: string; color: string }> = [
  { value: 'TODO', label: 'To Do', color: '#475569' },
  { value: 'IN_PROGRESS', label: 'In Progress', color: '#1D4ED8' },
  { value: 'IN_REVIEW', label: 'In Review', color: '#7C3AED' },
  { value: 'DONE', label: 'Done', color: '#15803D' },
  { value: 'BLOCKED', label: 'Blocked', color: '#B91C1C' },
];

interface TasksTablePresenterProps {
  tasks: TaskItem[];
  total: number;
  page: number;
  rowsPerPage: number;
  showProjectColumn: boolean;
  compactMode: boolean;
  updatingTaskId: string | null;
  onPageChange: (nextPage: number) => void;
  onRowsPerPageChange: (nextLimit: number) => void;
  onOpenProject: (projectId: string) => void;
  onInlineStatusChange: (task: TaskItem, nextStatus: TaskStatus) => void;
  onEdit: (task: TaskItem) => void;
  onDelete: (task: TaskItem) => void;
}

export function TasksTablePresenter({
  tasks,
  total,
  page,
  rowsPerPage,
  showProjectColumn,
  compactMode,
  updatingTaskId,
  onPageChange,
  onRowsPerPageChange,
  onOpenProject,
  onInlineStatusChange,
  onEdit,
  onDelete,
}: TasksTablePresenterProps) {
  return (
    <Card>
      <TableContainer>
        <Table size={compactMode ? 'small' : 'medium'}>
          <TableHead>
            <TableRow
              sx={{
                '& th': {
                  color: 'text.secondary',
                  fontWeight: 600,
                  fontSize: '0.74rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.03em',
                  bgcolor: '#F8FAFC',
                  borderColor: 'divider',
                  whiteSpace: 'nowrap',
                  px: 1.5,
                },
              }}
            >
              <TableCell>Task</TableCell>
              {showProjectColumn ? <TableCell>Project</TableCell> : null}
              <TableCell>Status</TableCell>
              <TableCell>Priority</TableCell>
              <TableCell align="right">Hours</TableCell>
              <TableCell align="right">Cost</TableCell>
              <TableCell align="right">Due Date</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {tasks.map((task) => {
              const statusMeta = STATUS_OPTIONS.find(
                (item) => item.value === task.status,
              );
              const isRowUpdating = updatingTaskId === task.id;

              return (
                <TableRow
                  key={task.id}
                  hover
                  sx={{
                    '& td': { px: 1.5 },
                    '&:last-child td': { borderBottom: 0 },
                  }}
                >
                  <TableCell sx={{ minWidth: 190, maxWidth: 250 }}>
                    <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>
                      {task.title}
                    </Typography>
                    {task.tags.length > 0 ? (
                      <Stack
                        direction="row"
                        spacing={0.5}
                        sx={{ mt: 0.5, flexWrap: 'wrap', gap: 0.5 }}
                      >
                        {task.tags.slice(0, 3).map((tag) => (
                          <Chip
                            key={tag}
                            label={tag}
                            size="small"
                            sx={{
                              height: 20,
                              fontSize: '0.7rem',
                              bgcolor: '#F1F5F9',
                              color: 'text.secondary',
                            }}
                          />
                        ))}
                      </Stack>
                    ) : null}
                  </TableCell>

                  {showProjectColumn ? (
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
                  ) : null}

                  <TableCell>
                    <Select
                      size="small"
                      value={task.status}
                      disabled={isRowUpdating}
                      aria-label={`Change status for ${task.title}`}
                      onChange={(event) =>
                        onInlineStatusChange(
                          task,
                          event.target.value as TaskStatus,
                        )
                      }
                      sx={{
                        minWidth: 118,
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        color: statusMeta?.color ?? 'text.primary',
                        bgcolor: 'background.paper',
                        '& .MuiSelect-select': {
                          py: 0.5,
                          px: 1,
                        },
                      }}
                    >
                      {STATUS_OPTIONS.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          <Box
                            component="span"
                            sx={{ color: option.color, fontWeight: 600 }}
                          >
                            {option.label}
                          </Box>
                        </MenuItem>
                      ))}
                    </Select>
                  </TableCell>

                  <TableCell>
                    <TaskPriorityChip priority={task.priority} />
                  </TableCell>

                  <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                    <Typography variant="body2" color="text.secondary">
                      {task.loggedHours}h / {task.estimatedHours}h
                    </Typography>
                  </TableCell>

                  <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {formatCurrency(task.cost)}
                    </Typography>
                  </TableCell>

                  <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                    <Typography variant="body2" color="text.secondary">
                      {formatDate(task.dueDate)}
                    </Typography>
                  </TableCell>

                  <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                    <Tooltip title="Edit task">
                      <IconButton
                        size="small"
                        aria-label={`Edit ${task.title}`}
                        onClick={() => onEdit(task)}
                      >
                        <EditOutlinedIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete task">
                      <IconButton
                        size="small"
                        color="error"
                        aria-label={`Delete ${task.title}`}
                        onClick={() => onDelete(task)}
                      >
                        <DeleteOutlinedIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        component="div"
        count={total}
        page={Math.max(0, page - 1)}
        onPageChange={(_event, nextZeroBasedPage) =>
          onPageChange(nextZeroBasedPage + 1)
        }
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={(event) =>
          onRowsPerPageChange(Number(event.target.value))
        }
        rowsPerPageOptions={[10, 20, 50]}
      />
    </Card>
  );
}
