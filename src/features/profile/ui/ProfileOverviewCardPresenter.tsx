import {
  Avatar,
  Box,
  Card,
  CardContent,
  Chip,
  Divider,
  Stack,
  Typography,
} from '@mui/material';
import { formatDate, getInitials } from '@/shared/lib/formatters';
import type { ProfileData } from '../model/types';

interface ProfileOverviewCardPresenterProps {
  profile: ProfileData;
}

export function ProfileOverviewCardPresenter({
  profile,
}: ProfileOverviewCardPresenterProps) {
  return (
    <Card>
      <CardContent sx={{ p: 3 }}>
        <Stack spacing={2} sx={{ alignItems: 'center', textAlign: 'center' }}>
          <Avatar
            src={profile.avatarUrl ?? undefined}
            alt={profile.fullName}
            sx={{
              width: 84,
              height: 84,
              fontSize: '1.75rem',
              fontWeight: 700,
              bgcolor: 'primary.main',
            }}
          >
            {getInitials(profile.fullName)}
          </Avatar>

          <Box>
            <Typography variant="h6">{profile.fullName}</Typography>
            <Typography variant="body2" color="text.secondary">
              @{profile.username}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.25 }}>
              {profile.email}
            </Typography>
          </Box>

          <Chip
            label={profile.role}
            size="small"
            color="primary"
            variant="outlined"
            sx={{ fontWeight: 700 }}
          />
        </Stack>

        <Divider sx={{ my: 2.5 }} />

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: 2,
            textAlign: 'center',
          }}
        >
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              {profile._count?.ownedProjects ?? 0}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Owned Projects
            </Typography>
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              {profile._count?.assignedTasks ?? 0}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Assigned Tasks
            </Typography>
          </Box>
        </Box>

        <Divider sx={{ my: 2.5 }} />

        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: 'block', textAlign: 'center' }}
        >
          Member since {formatDate(profile.createdAt)}
        </Typography>
      </CardContent>
    </Card>
  );
}
