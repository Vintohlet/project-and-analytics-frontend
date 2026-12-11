import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAppDispatch } from '@/app/store/hooks';
import { setCompactMode, showSnackbar } from '@/app/store/slices/uiSlice';
import { getApiErrorMessage } from '@/shared/api/httpClient';
import { queryKeys } from '@/shared/api/queryKeys';
import { profileApi } from '../api/profileApi';
import type {
  ChangePasswordPayload,
  UpdateProfilePayload,
  UpdateSettingsPayload,
} from './types';

export function useProfileQuery() {
  return useQuery({
    queryKey: queryKeys.me,
    queryFn: profileApi.getMe,
    staleTime: 60_000,
  });
}

export function useUpdateProfileMutation() {
  const queryClient = useQueryClient();
  const dispatch = useAppDispatch();

  return useMutation({
    mutationFn: (payload: UpdateProfilePayload) =>
      profileApi.updateProfile(payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(queryKeys.me, (prev: unknown) => {
        if (typeof prev === 'object' && prev !== null) {
          return { ...(prev as Record<string, unknown>), ...updated };
        }
        return updated;
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.me });
      dispatch(
        showSnackbar({
          message: 'Profile updated successfully.',
          severity: 'success',
        }),
      );
    },
    onError: (error) => {
      dispatch(
        showSnackbar({
          message: getApiErrorMessage(error, 'Failed to update profile.'),
          severity: 'error',
        }),
      );
    },
  });
}

export function useUpdateSettingsMutation() {
  const queryClient = useQueryClient();
  const dispatch = useAppDispatch();

  return useMutation({
    mutationFn: (payload: UpdateSettingsPayload) =>
      profileApi.updateSettings(payload),
    onSuccess: (updated) => {
      if (updated.settings?.compactMode !== undefined) {
        dispatch(setCompactMode(Boolean(updated.settings.compactMode)));
      }
      void queryClient.invalidateQueries({ queryKey: queryKeys.me });
      dispatch(
        showSnackbar({
          message: 'Preferences saved.',
          severity: 'success',
        }),
      );
    },
    onError: (error) => {
      dispatch(
        showSnackbar({
          message: getApiErrorMessage(error, 'Failed to save preferences.'),
          severity: 'error',
        }),
      );
    },
  });
}

export function useChangePasswordMutation() {
  const dispatch = useAppDispatch();

  return useMutation({
    mutationFn: (payload: ChangePasswordPayload) =>
      profileApi.changePassword(payload),
    onSuccess: () => {
      dispatch(
        showSnackbar({
          message: 'Password updated successfully.',
          severity: 'success',
        }),
      );
    },
    onError: (error) => {
      dispatch(
        showSnackbar({
          message: getApiErrorMessage(error, 'Failed to change password.'),
          severity: 'error',
        }),
      );
    },
  });
}
