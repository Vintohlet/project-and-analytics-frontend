import { type ReactNode, useEffect } from 'react';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { Provider as ReduxProvider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { logout } from '@/app/store/slices/authSlice';
import { store } from '@/app/store/store';
import { setUnauthorizedHandler } from '@/shared/api/httpClient';
import { appTheme } from '@/shared/config/theme';
import { GlobalSnackbar } from './GlobalSnackbar';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  useEffect(() => {
    setUnauthorizedHandler(() => {
      store.dispatch(logout());
      queryClient.clear();
    });

    return () => {
      setUnauthorizedHandler(null);
    };
  }, []);

  return (
    <ReduxProvider store={store}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider theme={appTheme}>
          <CssBaseline />
          <BrowserRouter>
            {children}
            <GlobalSnackbar />
          </BrowserRouter>
        </ThemeProvider>
        <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-left" />
      </QueryClientProvider>
    </ReduxProvider>
  );
}
