import ErrorOutlinedIcon from '@mui/icons-material/ErrorOutlined';
import RefreshIcon from '@mui/icons-material/Refresh';
import { Button, Card, CardContent, Stack, Typography } from '@mui/material';

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = 'Failed to load data',
  message,
  onRetry,
}: ErrorStateProps) {
  return (
    <Card>
      <CardContent sx={{ py: 5, px: 3 }}>
        <Stack spacing={1.5} sx={{ alignItems: 'center', textAlign: 'center' }}>
          <ErrorOutlinedIcon color="error" sx={{ fontSize: 40 }} />
          <Typography variant="h6">{title}</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 460 }}>
            {message}
          </Typography>
          {onRetry ? (
            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={onRetry}
              sx={{ mt: 1 }}
            >
              Try Again
            </Button>
          ) : null}
        </Stack>
      </CardContent>
    </Card>
  );
}
