import { Box, CircularProgress, Stack, Typography } from '@mui/material';

interface PageLoaderProps {
  label?: string;
}

export function PageLoader({ label = 'Loading module...' }: PageLoaderProps) {
  return (
    <Box
      sx={{
        minHeight: '40vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Stack spacing={1.5} sx={{ alignItems: 'center' }}>
        <CircularProgress size={30} />
        <Typography variant="body2" color="text.secondary">
          {label}
        </Typography>
      </Stack>
    </Box>
  );
}
