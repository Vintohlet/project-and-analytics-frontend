import { memo } from 'react';
import { Box, Card, CardContent, Typography } from '@mui/material';
import { formatCurrency } from '@/shared/lib/formatters';
import type { LedgerSummaryMetrics } from '../model/types';

interface DataGridSummaryBarProps {
  summary: LedgerSummaryMetrics;
}

export const DataGridSummaryBar = memo(function DataGridSummaryBar({
  summary,
}: DataGridSummaryBarProps) {
  return (
    <Box
      sx={{
        display: 'grid',
        gap: 2,
        gridTemplateColumns: {
          xs: '1fr',
          sm: 'repeat(2, 1fr)',
          lg: 'repeat(4, 1fr)',
        },
      }}
    >
      <Card>
        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
          <Typography variant="caption" color="text.secondary">
            Matching Records
          </Typography>
          <Typography variant="h5">
            {summary.filteredCount.toLocaleString()}
          </Typography>
        </CardContent>
      </Card>
      <Card>
        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
          <Typography variant="caption" color="text.secondary">
            Aggregated Cost
          </Typography>
          <Typography variant="h5">
            {formatCurrency(summary.totalCost)}
          </Typography>
        </CardContent>
      </Card>
      <Card>
        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
          <Typography variant="caption" color="text.secondary">
            Total Logged Hours
          </Typography>
          <Typography variant="h5">
            {summary.totalLoggedHours.toLocaleString()}h
          </Typography>
        </CardContent>
      </Card>
      <Card>
        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
          <Typography variant="caption" color="text.secondary">
            High-Risk Records (Score ≥ 70)
          </Typography>
          <Typography variant="h5">
            {summary.highRiskCount.toLocaleString()} (avg {summary.avgRiskScore})
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
});
