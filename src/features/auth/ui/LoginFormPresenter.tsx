import type { FormEvent } from 'react';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import {
  Alert,
  Button,
  CircularProgress,
  Divider,
  IconButton,
  InputAdornment,
  Link,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

export interface LoginFormPresenterProps {
  identifier: string;
  password: string;
  showPassword: boolean;
  isSubmitting: boolean;
  errorMessage: string | null;
  onIdentifierChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onToggleShowPassword: () => void;
  onFillDemo: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export function LoginFormPresenter({
  identifier,
  password,
  showPassword,
  isSubmitting,
  errorMessage,
  onIdentifierChange,
  onPasswordChange,
  onToggleShowPassword,
  onFillDemo,
  onSubmit,
}: LoginFormPresenterProps) {
  return (
    <Stack component="form" spacing={2.25} onSubmit={onSubmit} noValidate>
      {errorMessage ? <Alert severity="error">{errorMessage}</Alert> : null}

      <TextField
        label="Email or Username"
        value={identifier}
        onChange={(e) => onIdentifierChange(e.target.value)}
        placeholder="demo@nexus.dev"
        autoComplete="username"
        required
        fullWidth
        disabled={isSubmitting}
      />

      <TextField
        label="Password"
        type={showPassword ? 'text' : 'password'}
        value={password}
        onChange={(e) => onPasswordChange(e.target.value)}
        placeholder="Enter your password"
        autoComplete="current-password"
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
        disabled={isSubmitting || !identifier.trim() || !password}
        sx={{ py: 1.15 }}
      >
        {isSubmitting ? (
          <CircularProgress size={22} color="inherit" />
        ) : (
          'Sign In'
        )}
      </Button>

      <Divider>
        <Typography variant="caption" color="text.secondary">
          or use seeded demo account
        </Typography>
      </Divider>

      <Button
        type="button"
        variant="outlined"
        color="secondary"
        fullWidth
        disabled={isSubmitting}
        onClick={onFillDemo}
      >
        Fill Demo Credentials (demo@nexus.dev)
      </Button>

      <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
        Don&apos;t have an account?{' '}
        <Link component={RouterLink} to="/register" underline="hover" sx={{ fontWeight: 600 }}>
          Create one
        </Link>
      </Typography>
    </Stack>
  );
}
