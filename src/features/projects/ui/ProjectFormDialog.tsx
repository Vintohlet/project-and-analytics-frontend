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
import type { ProjectStatus } from '@/shared/ui/StatusChips';
import type {
  CreateProjectPayload,
  ProjectItem,
  UpdateProjectPayload,
} from '../model/types';

const PROJECT_STATUSES: Array<{ value: ProjectStatus; label: string }> = [
  { value: 'PLANNING', label: 'Planning' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'ON_HOLD', label: 'On Hold' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'ARCHIVED', label: 'Archived' },
];

function toDateInputValue(isoDate?: string | null): string {
  if (!isoDate) return '';
  return isoDate.slice(0, 10);
}

interface ProjectFormDialogProps {
  open: boolean;
  initialProject?: ProjectItem | null;
  isSubmitting: boolean;
  errorMessage: string | null;
  onClose: () => void;
  onSubmitCreate: (payload: CreateProjectPayload) => void;
  onSubmitUpdate: (id: string, payload: UpdateProjectPayload) => void;
}

export function ProjectFormDialog({
  open,
  initialProject,
  isSubmitting,
  errorMessage,
  onClose,
  onSubmitCreate,
  onSubmitUpdate,
}: ProjectFormDialogProps) {
  const isEditing = Boolean(initialProject);

  const [code, setCode] = useState(initialProject?.code ?? '');
  const [name, setName] = useState(initialProject?.name ?? '');
  const [description, setDescription] = useState(
    initialProject?.description ?? '',
  );
  const [status, setStatus] = useState<ProjectStatus>(
    initialProject?.status ?? 'PLANNING',
  );
  const [budget, setBudget] = useState(
    initialProject ? String(initialProject.budget) : '15000',
  );
  const [startDate, setStartDate] = useState(
    toDateInputValue(initialProject?.startDate),
  );
  const [endDate, setEndDate] = useState(
    toDateInputValue(initialProject?.endDate),
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const numericBudget = Number(budget);

    if (isEditing && initialProject) {
      onSubmitUpdate(initialProject.id, {
        name: name.trim(),
        description: description.trim() || null,
        status,
        budget: Number.isFinite(numericBudget) && numericBudget >= 0 ? numericBudget : 0,
        startDate: startDate ? new Date(`${startDate}T00:00:00.000Z`).toISOString() : null,
        endDate: endDate ? new Date(`${endDate}T00:00:00.000Z`).toISOString() : null,
      });
      return;
    }

    onSubmitCreate({
      code: code.trim().toUpperCase(),
      name: name.trim(),
      description: description.trim() || undefined,
      status,
      budget: Number.isFinite(numericBudget) && numericBudget >= 0 ? numericBudget : 0,
      startDate: startDate
        ? new Date(`${startDate}T00:00:00.000Z`).toISOString()
        : undefined,
      endDate: endDate
        ? new Date(`${endDate}T00:00:00.000Z`).toISOString()
        : undefined,
    });
  };

  const isValid =
    name.trim().length > 0 && (isEditing || code.trim().length >= 2);

  return (
    <Dialog
      open={open}
      onClose={isSubmitting ? undefined : onClose}
      maxWidth="sm"
      fullWidth
    >
      <Box component="form" onSubmit={handleSubmit} noValidate>
        <DialogTitle>
          {isEditing ? `Edit Project ${initialProject?.code}` : 'Create New Project'}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {errorMessage ? <Alert severity="error">{errorMessage}</Alert> : null}

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                label="Project Code"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="PRJ-NEW"
                required
                disabled={isEditing || isSubmitting}
                helperText="Letters, numbers, - or _"
                sx={{ flex: 1 }}
              />

              <FormControl size="small" sx={{ flex: 1 }}>
                <InputLabel id="project-form-status-label">Status</InputLabel>
                <Select
                  labelId="project-form-status-label"
                  label="Status"
                  value={status}
                  disabled={isSubmitting}
                  onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                >
                  {PROJECT_STATUSES.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Stack>

            <TextField
              label="Project Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Next-Gen Billing Dashboard"
              required
              fullWidth
              disabled={isSubmitting}
            />

            <TextField
              label="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief overview of goals and deliverables..."
              multiline
              rows={3}
              fullWidth
              disabled={isSubmitting}
            />

            <TextField
              label="Allocated Budget (USD)"
              type="number"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              slotProps={{ htmlInput: { min: 0, step: 500 } }}
              fullWidth
              disabled={isSubmitting}
            />

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                label="Start Date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                slotProps={{ inputLabel: { shrink: true } }}
                fullWidth
                disabled={isSubmitting}
              />
              <TextField
                label="Target End Date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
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
              'Create Project'
            )}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
