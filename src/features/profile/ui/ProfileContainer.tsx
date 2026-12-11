import { Box, Skeleton, Stack, Typography } from '@mui/material';
import { getApiErrorMessage } from '@/shared/api/httpClient';
import { ErrorState } from '@/shared/ui/ErrorState';
import {
  useChangePasswordMutation,
  useProfileQuery,
  useUpdateProfileMutation,
  useUpdateSettingsMutation,
} from '../model/useProfile';
import { ChangePasswordPresenter } from './ChangePasswordPresenter';
import { ProfileFormPresenter } from './ProfileFormPresenter';
import { ProfileOverviewCardPresenter } from './ProfileOverviewCardPresenter';
import { UserSettingsPresenter } from './UserSettingsPresenter';

export function ProfileContainer() {
  const profileQuery = useProfileQuery();
  const updateProfileMutation = useUpdateProfileMutation();
  const updateSettingsMutation = useUpdateSettingsMutation();
  const changePasswordMutation = useChangePasswordMutation();

  if (profileQuery.isLoading) {
    return (
      <Box
        sx={{
          display: 'grid',
          gap: 3,
          gridTemplateColumns: { xs: '1fr', lg: '320px minmax(0, 1fr)' },
        }}
      >
        <Skeleton variant="rounded" height={320} sx={{ borderRadius: 3 }} />
        <Stack spacing={3}>
          <Skeleton variant="rounded" height={280} sx={{ borderRadius: 3 }} />
          <Skeleton variant="rounded" height={240} sx={{ borderRadius: 3 }} />
        </Stack>
      </Box>
    );
  }

  if (profileQuery.isError || !profileQuery.data) {
    return (
      <ErrorState
        title="Unable to load profile"
        message={getApiErrorMessage(profileQuery.error)}
        onRetry={() => {
          void profileQuery.refetch();
        }}
      />
    );
  }

  const profile = profileQuery.data;

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h5">Profile & Settings</Typography>
        <Typography variant="body2" color="text.secondary">
          Manage your personal details, workspace preferences, and password
        </Typography>
      </Box>

      <Box
        sx={{
          display: 'grid',
          gap: 3,
          alignItems: 'start',
          gridTemplateColumns: { xs: '1fr', lg: '320px minmax(0, 1fr)' },
        }}
      >
        <ProfileOverviewCardPresenter profile={profile} />

        <Stack spacing={3}>
          <ProfileFormPresenter
            key={`${profile.updatedAt}-${profile.fullName}-${profile.username}-${profile.avatarUrl ?? ''}`}
            profile={profile}
            isSubmitting={updateProfileMutation.isPending}
            errorMessage={
              updateProfileMutation.isError
                ? getApiErrorMessage(updateProfileMutation.error)
                : null
            }
            onSubmit={(payload) => updateProfileMutation.mutate(payload)}
          />

          <UserSettingsPresenter
            key={JSON.stringify(profile.settings)}
            settings={profile.settings ?? {}}
            isSubmitting={updateSettingsMutation.isPending}
            onSubmit={(payload) => updateSettingsMutation.mutate(payload)}
          />

          <ChangePasswordPresenter
            isSubmitting={changePasswordMutation.isPending}
            errorMessage={
              changePasswordMutation.isError
                ? getApiErrorMessage(changePasswordMutation.error)
                : null
            }
            onSubmit={(payload, resetForm) => {
              changePasswordMutation.mutate(payload, {
                onSuccess: () => resetForm(),
              });
            }}
          />
        </Stack>
      </Box>
    </Stack>
  );
}
