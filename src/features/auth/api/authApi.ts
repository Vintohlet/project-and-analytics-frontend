import { httpClient } from '@/shared/api/httpClient';
import type {
  AuthResponse,
  LoginPayload,
  RegisterPayload,
  UserProfile,
} from '../model/types';

export const authApi = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    const { data } = await httpClient.post<AuthResponse>('/auth/login', payload);
    return data;
  },

  async register(payload: RegisterPayload): Promise<AuthResponse> {
    const { data } = await httpClient.post<AuthResponse>(
      '/auth/register',
      payload,
    );
    return data;
  },

  async getMe(): Promise<UserProfile> {
    const { data } = await httpClient.get<UserProfile>('/users/me');
    return data;
  },
};
