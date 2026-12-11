import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/app/store/hooks';
import { logout, setAccessToken } from '@/app/store/slices/authSlice';
import { setCompactMode, showSnackbar } from '@/app/store/slices/uiSlice';
import { queryKeys } from '@/shared/api/queryKeys';
import { authApi } from '../api/authApi';
import type { LoginPayload, RegisterPayload } from './types';

export function useCurrentUserQuery() {
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const dispatch = useAppDispatch();

  const query = useQuery({
    queryKey: queryKeys.me,
    queryFn: authApi.getMe,
    enabled: isAuthenticated,
    staleTime: 60_000,
    retry: false,
  });

  useEffect(() => {
    if (query.data?.settings?.compactMode !== undefined) {
      dispatch(setCompactMode(Boolean(query.data.settings.compactMode)));
    }
  }, [query.data?.settings?.compactMode, dispatch]);

  return query;
}

export function useLoginMutation() {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (payload: LoginPayload) => authApi.login(payload),
    onSuccess: (data) => {
      dispatch(setAccessToken(data.accessToken));
      queryClient.setQueryData(queryKeys.me, data.user);
      void queryClient.invalidateQueries({ queryKey: queryKeys.me });
      dispatch(
        showSnackbar({
          message: `Welcome back, ${data.user.fullName}!`,
          severity: 'success',
        }),
      );
      navigate('/dashboard', { replace: true });
    },
  });
}

export function useRegisterMutation() {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (payload: RegisterPayload) => authApi.register(payload),
    onSuccess: (data) => {
      dispatch(setAccessToken(data.accessToken));
      queryClient.setQueryData(queryKeys.me, data.user);
      void queryClient.invalidateQueries({ queryKey: queryKeys.me });
      dispatch(
        showSnackbar({
          message: `Account created! Welcome, ${data.user.fullName}.`,
          severity: 'success',
        }),
      );
      navigate('/dashboard', { replace: true });
    },
  });
}

export function useLogout() {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return () => {
    dispatch(logout());
    queryClient.clear();
    dispatch(
      showSnackbar({
        message: 'You have been signed out.',
        severity: 'info',
      }),
    );
    navigate('/login', { replace: true });
  };
}
