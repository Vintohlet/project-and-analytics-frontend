import { Box, Container } from '@mui/material';
import { DataGridContainer } from '@/features/data-grid';

/**
 * Public unauthenticated entry point rendering the exact 2,500-record Data Grid
 * so automated Lighthouse audits can profile cold load performance directly.
 */
export function PerformanceLabPage() {
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', py: 3 }}>
      <Container maxWidth="xl">
        <DataGridContainer />
      </Container>
    </Box>
  );
}
