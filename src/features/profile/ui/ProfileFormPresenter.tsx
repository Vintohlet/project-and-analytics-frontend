import { type FormEvent, useState } from 'react';
import {
  Alert,
  Avatar,
  Box,
  Button,
  ButtonBase,
  Card,
  CardContent,
  CircularProgress,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { getInitials } from '@/shared/lib/formatters';
import type { ProfileData, UpdateProfilePayload } from '../model/types';

function buildAvatarPresets(fullName: string, username: string) {
  const initialsSeed = encodeURIComponent(fullName.trim() || username || 'User');
  const styleSeed = encodeURIComponent(username.trim() || fullName || 'User');
  return [
    {
      label: 'Initials',
      url: `https://api.dicebear.com/9.x/initials/svg?seed=${initialsSeed}`,
    },
    {
      label: 'Shapes',
      url: `https://api.dicebear.com/9.x/shapes/svg?seed=${styleSeed}`,
    },
    {
      label: 'Glass',
      url: `https://api.dicebear.com/9.x/glass/svg?seed=${styleSeed}`,
    },
    {
      label: 'Identicon',
      url: `https://api.dicebear.com/9.x/identicon/svg?seed=${styleSeed}`,
    },
    {
      label: 'Bottts',
      url: `https://api.dicebear.com/9.x/bottts-neutral/svg?seed=${styleSeed}`,
    },
  ];
}

interface ProfileFormPresenterProps {
  profile: ProfileData;
  isSubmitting: boolean;
  errorMessage: string | null;
  onSubmit: (payload: UpdateProfilePayload) => void;
}

export function ProfileFormPresenter({
  profile,
  isSubmitting,
  errorMessage,
  onSubmit,
}: ProfileFormPresenterProps) {
  const [fullName, setFullName] = useState(profile.fullName);
  const [username, setUsername] = useState(profile.username);
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl ?? '');

  const presets = buildAvatarPresets(fullName, username);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedUrl = avatarUrl.trim();
    onSubmit({
      fullName: fullName.trim(),
      username: username.trim(),
      avatarUrl: trimmedUrl ? trimmedUrl : null,
    });
  };

  const isValid = fullName.trim().length > 0 && username.trim().length >= 3;

  return (
    <Card>
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ mb: 2.5 }}>
          <Typography variant="h6">Profile Details</Typography>
          <Typography variant="body2" color="text.secondary">
            Update your display name, username, and profile avatar
          </Typography>
        </Box>

        <Stack component="form" spacing={2.25} onSubmit={handleSubmit} noValidate>
          {errorMessage ? <Alert severity="error">{errorMessage}</Alert> : null}

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField
              label="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              fullWidth
              disabled={isSubmitting}
            />
            <TextField
              label="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              fullWidth
              disabled={isSubmitting}
            />
          </Stack>

          <TextField
            label="Email Address"
            value={profile.email}
            disabled
            fullWidth
            helperText="Email address cannot be changed directly"
          />

          <Stack spacing={1.25}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1.5}
              sx={{ alignItems: { xs: 'stretch', sm: 'center' } }}
            >
              <Avatar
                src={avatarUrl.trim() || undefined}
                alt={fullName}
                sx={{
                  width: 44,
                  height: 44,
                  bgcolor: 'primary.main',
                  fontWeight: 600,
                  flexShrink: 0,
                }}
              >
                {getInitials(fullName)}
              </Avatar>

              <TextField
                label="Avatar URL (optional)"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder="https://example.com/avatar.png (leave blank for initials)"
                fullWidth
                disabled={isSubmitting}
              />

              <Button
                type="button"
                variant="outlined"
                color="secondary"
                size="small"
                disabled={isSubmitting || !avatarUrl}
                onClick={() => setAvatarUrl('')}
                sx={{ flexShrink: 0, height: 40 }}
              >
                Use Initials
              </Button>
            </Stack>

            <Stack
              direction="row"
              spacing={1}
              sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 1 }}
            >
              <Typography variant="caption" color="text.secondary">
                Quick presets:
              </Typography>
              {presets.map((preset) => {
                const isSelected = avatarUrl === preset.url;
                return (
                  <Tooltip key={preset.label} title={preset.label}>
                    <ButtonBase
                      type="button"
                      onClick={() => setAvatarUrl(preset.url)}
                      aria-label={`Select ${preset.label} avatar preset`}
                      sx={{
                        borderRadius: '50%',
                        p: '2px',
                        border: '2px solid',
                        borderColor: isSelected ? 'primary.main' : 'transparent',
                      }}
                    >
                      <Avatar
                        src={preset.url}
                        alt={preset.label}
                        sx={{ width: 32, height: 32 }}
                      />
                    </ButtonBase>
                  </Tooltip>
                );
              })}
            </Stack>
          </Stack>

          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              type="submit"
              variant="contained"
              disabled={isSubmitting || !isValid}
            >
              {isSubmitting ? (
                <CircularProgress size={18} color="inherit" />
              ) : (
                'Save Profile'
              )}
            </Button>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}
