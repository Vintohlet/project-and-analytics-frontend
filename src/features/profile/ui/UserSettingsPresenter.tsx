import { type FormEvent, useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Divider,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Switch,
  Typography,
} from '@mui/material';
import type { ProfileSettings, UpdateSettingsPayload } from '../model/types';

interface UserSettingsPresenterProps {
  settings: ProfileSettings;
  isSubmitting: boolean;
  onSubmit: (payload: UpdateSettingsPayload) => void;
}

export function UserSettingsPresenter({
  settings,
  isSubmitting,
  onSubmit,
}: UserSettingsPresenterProps) {
  const [emailNotifications, setEmailNotifications] = useState(
    settings.emailNotifications ?? true,
  );
  const [compactMode, setCompactMode] = useState(
    settings.compactMode ?? false,
  );
  const [language, setLanguage] = useState<'en' | 'ru'>(
    settings.language ?? 'en',
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit({
      emailNotifications,
      compactMode,
      language,
    });
  };

  return (
    <Card>
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ mb: 2.5 }}>
          <Typography variant="h6">Workspace Preferences</Typography>
          <Typography variant="body2" color="text.secondary">
            Configure notifications and table density across all modules
          </Typography>
        </Box>

        <Stack component="form" spacing={2} onSubmit={handleSubmit}>
          <Stack
            direction="row"
            sx={{ justifyContent: 'space-between', alignItems: 'center', gap: 2 }}
          >
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                Email Notifications
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Receive summaries when projects or assigned tasks change status
              </Typography>
            </Box>
            <FormControlLabel
              control={
                <Switch
                  checked={emailNotifications}
                  onChange={(e) => setEmailNotifications(e.target.checked)}
                  disabled={isSubmitting}
                />
              }
              label=""
              sx={{ m: 0 }}
            />
          </Stack>

          <Divider />

          <Stack
            direction="row"
            sx={{ justifyContent: 'space-between', alignItems: 'center', gap: 2 }}
          >
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                Compact Table Mode
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Use tighter row spacing in Dashboard and Tasks tables (synced via Redux)
              </Typography>
            </Box>
            <FormControlLabel
              control={
                <Switch
                  checked={compactMode}
                  onChange={(e) => setCompactMode(e.target.checked)}
                  disabled={isSubmitting}
                />
              }
              label=""
              sx={{ m: 0 }}
            />
          </Stack>

          <Divider />

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            sx={{
              justifyContent: 'space-between',
              alignItems: { xs: 'stretch', sm: 'center' },
            }}
          >
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                Preferred Report Language
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Saved to your user account settings
              </Typography>
            </Box>

            <FormControl size="small" sx={{ minWidth: 160 }}>
              <InputLabel id="settings-language-label">Language</InputLabel>
              <Select
                labelId="settings-language-label"
                label="Language"
                value={language}
                disabled={isSubmitting}
                onChange={(e) => setLanguage(e.target.value as 'en' | 'ru')}
              >
                <MenuItem value="en">English (EN)</MenuItem>
                <MenuItem value="ru">Russian (RU)</MenuItem>
              </Select>
            </FormControl>
          </Stack>

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', pt: 0.5 }}>
            <Button type="submit" variant="contained" disabled={isSubmitting}>
              {isSubmitting ? (
                <CircularProgress size={18} color="inherit" />
              ) : (
                'Save Preferences'
              )}
            </Button>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}
