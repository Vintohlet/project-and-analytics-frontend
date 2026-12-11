import { type FormEvent, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
} from '@mui/material';
import type { TaskPriority, TaskStatus } from '@/shared/ui/StatusChips';
import type {
  CreateTaskPayload,
  TaskItem,
  TaskProjectSummary,
  UpdateTaskPayload,
} from '../model/types';

const TASK_STATUSES: Array<{ value: TaskStatus; label: string }> = [
  { value: 'TODO', label: 'To Do' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'IN_REVIEW', label: 'In Review' },
  { value: 'DONE', label: 'Done' },
  { value: 'BLOCKED', label: 'Blocked' },
];

const TASK_PRIORITIES: Array<{ value: TaskPriority; label: string }> = [
  { value: 'LOW', label: 'Low' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HIGH', label: 'High' },
  { value: 'CRITICAL', label: 'Critical' },
];

function toDateInputValue(isoDate?: string | null): string {
  if (!isoDate) return '';
  return isoDate.slice(0, 10);
}

interface TaskFormDialogProps {
  open: boolean;
  initialTask?: TaskItem | null;
  fixedProjectId?: string;
  projectOptions: TaskProjectSummary[];
  isSubmitting: boolean;
  errorMessage: string | null;
  onClose: () => void;
  onSubmitCreate: (payload: CreateTaskPayload) => void;
  onSubmitUpdate: (id: string, payload: UpdateTaskPayload) => void;
}

export function TaskFormDialog({
  open,
  initialTask,
  fixedProjectId,
  projectOptions,
  isSubmitting,
  errorMessage,
  onClose,
  onSubmitCreate,
  onSubmitUpdate,
}: TaskFormDialogProps) {
  const isEditing = Boolean(initialTask);

  const [projectId, setProjectId] = useState(
    initialTask?.projectId ?? fixedProjectId ?? projectOptions[0]?.id ?? '',
  );
  const [title, setTitle] = useState(initialTask?.title ?? '');
  const [description, setDescription] = useState(
    initialTask?.description ?? '',
  );
  const [status, setStatus] = useState<TaskStatus>(
    initialTask?.status ?? 'TODO',
  );
  const [priority, setPriority] = useState<TaskPriority>(
    initialTask?.priority ?? 'MEDIUM',
  );
  const [estimatedHours, setEstimatedHours] = useState(
    initialTask ? String(initialTask.estimatedHours) : '8',
  );
  const [loggedHours, setLoggedHours] = useState(
    initialTask ? String(initialTask.loggedHours) : '0',
  );
  const [cost, setCost] = useState(initialTask ? String(initialTask.cost) : '0');
  const [tagsInput, setTagsInput] = useState(
    initialTask?.tags.join(', ') ?? '',
  );
  const [dueDate, setDueDate] = useState(
    toDateInputValue(initialTask?.dueDate),
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const parsedEstimated = Math.max(0, Number(estimatedHours) || 0);
    const parsedLogged = Math.max(0, Number(loggedHours) || 0);
    const parsedCost = Math.max(0, Number(cost) || 0);
    const parsedTags = tagsInput
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean);

    if (isEditing && initialTask) {
      onSubmitUpdate(initialTask.id, {
        title: title.trim(),
        description: description.trim() || null,
        status,
        priority,
        estimatedHours: parsedEstimated,
        loggedHours: parsedLogged,
        cost: parsedCost,
        tags: parsedTags,
        dueDate: dueDate
          ? new Date(`${dueDate}T00:00:00.000Z`).toISOString()
          : null,
      });
      return;
    }

    onSubmitCreate({
      projectId,
      title: title.trim(),
      description: description.trim() || undefined,
      status,
      priority,
      estimatedHours: parsedEstimated,
      loggedHours: parsedLogged,
      cost: parsedCost,
      tags: parsedTags,
      dueDate: dueDate
        ? new Date(`${dueDate}T00:00:00.000Z`).toISOString()
        : undefined,
    });
  };

  const isValid = title.trim().length > 0 && (isEditing || Boolean(projectId));

  return (
    <Dialog
      open={open}
      onClose={isSubmitting ? undefined : onClose}
      maxWidth="sm"
      fullWidth
    >
      <Box component="form" onSubmit={handleSubmit} noValidate>
        <DialogTitle>
          {isEditing ? 'Edit Task' : 'Create New Task'}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {errorMessage ? <Alert severity="error">{errorMessage}</Alert> : null}

            {!fixedProjectId && !isEditing ? (
              <FormControl size="small" fullWidth required>
                <InputLabel id="task-form-project-label">Project</InputLabel>
                <Select
                  labelId="task-form-project-label"
                  label="Project"
                  value={projectId}
                  disabled={isSubmitting}
                  onChange={(e) => setProjectId(e.target.value)}
                >
                  {projectOptions.map((project) => (
                    <MenuItem key={project.id} value={project.id}>
                      {project.code} — {project.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            ) : null}

            <TextField
              label="Task Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Implement dashboard export action"
              required
              fullWidth
              disabled={isSubmitting}
            />

            <TextField
              label="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Details, acceptance criteria, or notes..."
              multiline
              rows={2}
              fullWidth
              disabled={isSubmitting}
            />

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <FormControl size="small" fullWidth>
                <InputLabel id="task-form-status-label">Status</InputLabel>
                <Select
                  labelId="task-form-status-label"
                  label="Status"
                  value={status}
                  disabled={isSubmitting}
                  onChange={(e) => setStatus(e.target.value as TaskStatus)}
                >
                  {TASK_STATUSES.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl size="small" fullWidth>
                <InputLabel id="task-form-priority-label">Priority</InputLabel>
                <Select
                  labelId="task-form-priority-label"
                  label="Priority"
                  value={priority}
                  disabled={isSubmitting}
                  onChange={(e) => setPriority(e.target.value as TaskPriority)}
                >
                  {TASK_PRIORITIES.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Stack>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                label="Estimated Hours"
                type="number"
                value={estimatedHours}
                onChange={(e) => setEstimatedHours(e.target.value)}
                slotProps={{ htmlInput: { min: 0, step: 0.5 } }}
                fullWidth
                disabled={isSubmitting}
              />
              <TextField
                label="Logged Hours"
                type="number"
                value={loggedHours}
                onChange={(e) => setLoggedHours(e.target.value)}
                slotProps={{ htmlInput: { min: 0, step: 0.5 } }}
                fullWidth
                disabled={isSubmitting}
              />
              <TextField
                label="Cost (USD)"
                type="number"
                value={cost}
                onChange={(e) => setCost(e.target.value)}
                slotProps={{ htmlInput: { min: 0, step: 50 } }}
                fullWidth
                disabled={isSubmitting}
              />
            </Stack>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                label="Tags (comma-separated)"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="frontend, charts, api"
                fullWidth
                disabled={isSubmitting}
              />
              <TextField
                label="Due Date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                slotProps={{ inputLabel: { shrink: true } }}
                fullWidth
                disabled={isSubmitting}
              />
            </Stack>
          </Stack>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={onClose} color="secondary" disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isSubmitting || !isValid}
          >
            {isSubmitting ? (
              <CircularProgress size={18} color="inherit" />
            ) : isEditing ? (
              'Save Changes'
            ) : (
              'Create Task'
            )}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
