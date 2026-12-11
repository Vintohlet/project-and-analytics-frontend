import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type SnackbarSeverity = 'success' | 'error' | 'info' | 'warning';

interface SnackbarState {
  open: boolean;
  message: string;
  severity: SnackbarSeverity;
}

interface UiState {
  mobileSidebarOpen: boolean;
  compactMode: boolean;
  selectedDashboardProjectId: string | null;
  snackbar: SnackbarState;
}

const initialState: UiState = {
  mobileSidebarOpen: false,
  compactMode: false,
  selectedDashboardProjectId: null,
  snackbar: {
    open: false,
    message: '',
    severity: 'info',
  },
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setMobileSidebarOpen(state, action: PayloadAction<boolean>) {
      state.mobileSidebarOpen = action.payload;
    },
    toggleMobileSidebar(state) {
      state.mobileSidebarOpen = !state.mobileSidebarOpen;
    },
    setCompactMode(state, action: PayloadAction<boolean>) {
      state.compactMode = action.payload;
    },
    setSelectedDashboardProjectId(state, action: PayloadAction<string | null>) {
      state.selectedDashboardProjectId = action.payload;
    },
    showSnackbar(
      state,
      action: PayloadAction<{ message: string; severity?: SnackbarSeverity }>,
    ) {
      state.snackbar = {
        open: true,
        message: action.payload.message,
        severity: action.payload.severity ?? 'info',
      };
    },
    hideSnackbar(state) {
      state.snackbar.open = false;
    },
  },
});

export const {
  setMobileSidebarOpen,
  toggleMobileSidebar,
  setCompactMode,
  setSelectedDashboardProjectId,
  showSnackbar,
  hideSnackbar,
} = uiSlice.actions;
export const uiReducer = uiSlice.reducer;
