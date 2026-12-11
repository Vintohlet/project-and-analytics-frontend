import type { ReactNode } from 'react';
import InsightsIcon from '@mui/icons-material/Insights';
import { Box, Card, CardContent, Stack, Typography } from '@mui/material';

interface AuthCardLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export function AuthCardLayout({
  title,
  subtitle,
  children,
}: AuthCardLayoutProps) {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
        p: 2,
      }}
    >
      <Card sx={{ width: '100%', maxWidth: 440, boxShadow: '0 8px 30px rgba(15, 23, 42, 0.06)' }}>
        <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
          <Stack spacing={3}>
            <Stack spacing={1} sx={{ alignItems: 'center', textAlign: 'center' }}>
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: 2.5,
                  bgcolor: 'primary.main',
                  color: 'primary.contrastText',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mb: 0.5,
                }}
              >
                <InsightsIcon fontSize="medium" />
              </Box>
              <Typography variant="h5" color="text.primary">
                {title}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {subtitle}
              </Typography>
            </Stack>

            {children}
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}
