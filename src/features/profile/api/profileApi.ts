import { httpClient } from '@/shared/api/httpClient';
import type {
  ChangePasswordPayload,
  ProfileData,
  UpdateProfilePayload,
  UpdateSettingsPayload,
} from '../model/types';

export const profileApi = {
  async getMe(): Promise<ProfileData> {
    const { data } = await httpClient.get<ProfileData>('/users/me');
    return data;
  },

  async updateProfile(payload: UpdateProfilePayload): Promise<ProfileData> {
    const { data } = await httpClient.patch<ProfileData>('/users/me', payload);
    return data;
  },

  async updateSettings(payload: UpdateSettingsPayload): Promise<ProfileData> {
    const { data } = await httpClient.patch<ProfileData>(
      '/users/me/settings',
      payload,
    );
    return data;
  },

  async changePassword(
    payload: ChangePasswordPayload,
  ): Promise<{ message: string }> {
    const { data } = await httpClient.patch<{ message: string }>(
      '/users/me/password',
      payload,
    );
    return data;
  },
};
