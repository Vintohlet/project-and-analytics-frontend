import { type FormEvent, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import type { ChangePasswordPayload } from '../model/types';

interface ChangePasswordPresenterProps {
  isSubmitting: boolean;
  errorMessage: string | null;
  onSubmit: (payload: ChangePasswordPayload, resetForm: () => void) => void;
}

export function ChangePasswordPresenter({
  isSubmitting,
  errorMessage,
  onSubmit,
}: ChangePasswordPresenterProps) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const mismatch =
    confirmPassword.length > 0 && newPassword !== confirmPassword;

  const isValid =
    currentPassword.length > 0 &&
    newPassword.length >= 6 &&
    newPassword === confirmPassword;

  const resetForm = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isValid) return;
    onSubmit({ currentPassword, newPassword }, resetForm);
  };

  return (
    <Card>
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ mb: 2.5 }}>
          <Typography variant="h6">Security & Password</Typography>
          <Typography variant="body2" color="text.secondary">
            Change your account password (minimum 6 characters)
          </Typography>
        </Box>

        <Stack component="form" spacing={2} onSubmit={handleSubmit} noValidate>
          {errorMessage ? <Alert severity="error">{errorMessage}</Alert> : null}

          <TextField
            label="Current Password"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            autoComplete="current-password"
            required
            fullWidth
            disabled={isSubmitting}
          />

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField
              label="New Password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              autoComplete="new-password"
              helperText="At least 6 characters"
              required
              fullWidth
              disabled={isSubmitting}
            />
            <TextField
              label="Confirm New Password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              error={mismatch}
              helperText={mismatch ? 'Passwords do not match' : ' '}
              required
              fullWidth
              disabled={isSubmitting}
            />
          </Stack>

          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              type="submit"
              variant="outlined"
              disabled={isSubmitting || !isValid}
            >
              {isSubmitting ? (
                <CircularProgress size={18} color="inherit" />
              ) : (
                'Update Password'
              )}
            </Button>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}
