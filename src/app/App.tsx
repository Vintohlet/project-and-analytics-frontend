import { Box, Container, Typography } from '@mui/material';

export function App() {
  return (
    <Container maxWidth="md">
      <Box sx={{ py: 8 }}>
        <Typography variant="h4" sx={{ fontWeight: 700 }} gutterBottom>
          Projects & Analytics Hub
        </Typography>
        <Typography color="text.secondary">
          Frontend workspace initialized with Pragmatic FSD, Redux Toolkit, TanStack Query,
          Material UI, and Recharts.
        </Typography>
      </Box>
    </Container>
  );
}
