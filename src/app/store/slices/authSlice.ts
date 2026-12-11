import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import {
  clearAccessToken,
  getStoredAccessToken,
  saveAccessToken,
} from '@/shared/api/httpClient';

interface AuthState {
  accessToken: string | null;
  isAuthenticated: boolean;
}

const initialToken = getStoredAccessToken();

const initialState: AuthState = {
  accessToken: initialToken,
  isAuthenticated: Boolean(initialToken),
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAccessToken(state, action: PayloadAction<string>) {
      state.accessToken = action.payload;
      state.isAuthenticated = true;
      saveAccessToken(action.payload);
    },
    logout(state) {
      state.accessToken = null;
      state.isAuthenticated = false;
      clearAccessToken();
    },
  },
});

export const { setAccessToken, logout } = authSlice.actions;
export const authReducer = authSlice.reducer;
