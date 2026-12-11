import type { FormEvent } from 'react';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import {
  Alert,
  Button,
  CircularProgress,
  IconButton,
  InputAdornment,
  Link,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

export interface RegisterFormPresenterProps {
  fullName: string;
  username: string;
  email: string;
  password: string;
  showPassword: boolean;
  isSubmitting: boolean;
  errorMessage: string | null;
  onFullNameChange: (value: string) => void;
  onUsernameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onToggleShowPassword: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export function RegisterFormPresenter({
  fullName,
  username,
  email,
  password,
  showPassword,
  isSubmitting,
  errorMessage,
  onFullNameChange,
  onUsernameChange,
  onEmailChange,
  onPasswordChange,
  onToggleShowPassword,
  onSubmit,
}: RegisterFormPresenterProps) {
  const isDisabled =
    isSubmitting ||
    !fullName.trim() ||
    username.trim().length < 3 ||
    !email.trim() ||
    password.length < 6;

  return (
    <Stack component="form" spacing={2} onSubmit={onSubmit} noValidate>
      {errorMessage ? <Alert severity="error">{errorMessage}</Alert> : null}

      <TextField
        label="Full Name"
        value={fullName}
        onChange={(e) => onFullNameChange(e.target.value)}
        placeholder="Alex Johnson"
        autoComplete="name"
        required
        fullWidth
        disabled={isSubmitting}
      />

      <TextField
        label="Username"
        value={username}
        onChange={(e) => onUsernameChange(e.target.value)}
        placeholder="alex_dev"
        helperText="At least 3 characters (letters, numbers, _, ., -)"
        autoComplete="username"
        required
        fullWidth
        disabled={isSubmitting}
      />

      <TextField
        label="Email"
        type="email"
        value={email}
        onChange={(e) => onEmailChange(e.target.value)}
        placeholder="alex@example.com"
        autoComplete="email"
        required
        fullWidth
        disabled={isSubmitting}
      />

      <TextField
        label="Password"
        type={showPassword ? 'text' : 'password'}
        value={password}
        onChange={(e) => onPasswordChange(e.target.value)}
        placeholder="Minimum 6 characters"
        autoComplete="new-password"
        required
        fullWidth
        disabled={isSubmitting}
        slotProps={{
          input: {
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={onToggleShowPassword}
                  edge="end"
                  size="small"
                >
                  {showPassword ? (
                    <VisibilityOffIcon fontSize="small" />
                  ) : (
                    <VisibilityIcon fontSize="small" />
                  )}
                </IconButton>
              </InputAdornment>
            ),
          },
        }}
      />

      <Button
        type="submit"
        variant="contained"
        size="large"
        fullWidth
        disabled={isDisabled}
        sx={{ py: 1.15, mt: 0.5 }}
      >
        {isSubmitting ? (
          <CircularProgress size={22} color="inherit" />
        ) : (
          'Create Account'
        )}
      </Button>

      <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
        Already have an account?{' '}
        <Link component={RouterLink} to="/login" underline="hover" sx={{ fontWeight: 600 }}>
          Sign in
        </Link>
      </Typography>
    </Stack>
  );
}
