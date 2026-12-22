import { memo } from 'react';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import FolderOutlinedIcon from '@mui/icons-material/FolderOutlined';
import TaskAltIcon from '@mui/icons-material/TaskAlt';
import {
  Box,
  Card,
  CardContent,
  LinearProgress,
  Stack,
  Typography,
} from '@mui/material';
import { formatCurrency } from '@/shared/lib/formatters';
import type { DashboardSummary } from '../model/types';

interface KpiCardsPresenterProps {
  summary: DashboardSummary;
}

export const KpiCardsPresenter = memo(function KpiCardsPresenter({
  summary,
}: KpiCardsPresenterProps) {
  const hoursUtilization =
    summary.totalEstimatedHours > 0
      ? Math.min(
          100,
          Math.round(
            (summary.totalLoggedHours / summary.totalEstimatedHours) * 100,
          ),
        )
      : 0;

  const cards = [
    {
      label: 'Total Projects',
      value: String(summary.totalProjects),
      subtitle: `${summary.activeProjects} active · ${summary.completedProjects} completed`,
      icon: FolderOutlinedIcon,
      accent: '#2563EB',
      accentBg: '#EFF6FF',
      progress: null as number | null,
    },
    {
      label: 'Task Completion',
      value: `${summary.completionRate}%`,
      subtitle: `${summary.completedTasks} of ${summary.totalTasks} done · ${summary.blockedTasks} blocked`,
      icon: TaskAltIcon,
      accent: '#16A34A',
      accentBg: '#F0FDF4',
      progress: summary.completionRate,
    },
    {
      label: 'Budget Spent',
      value: formatCurrency(summary.totalSpent),
      subtitle: `${summary.budgetUtilization}% of ${formatCurrency(summary.totalBudget)} allocated`,
      icon: AttachMoneyIcon,
      accent: '#D97706',
      accentBg: '#FFFBEB',
      progress: Math.min(100, summary.budgetUtilization),
    },
    {
      label: 'Hours Logged',
      value: `${summary.totalLoggedHours}h`,
      subtitle: `${hoursUtilization}% of ${summary.totalEstimatedHours}h estimated`,
      icon: AccessTimeIcon,
      accent: '#7C3AED',
      accentBg: '#F5F3FF',
      progress: hoursUtilization,
    },
  ];

  return (
    <Box
      sx={{
        display: 'grid',
        gap: 2.5,
        gridTemplateColumns: {
          xs: '1fr',
          sm: 'repeat(2, minmax(0, 1fr))',
          lg: 'repeat(4, minmax(0, 1fr))',
        },
      }}
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Card key={card.label}>
            <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
              <Stack
                direction="row"
                sx={{
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  mb: 1.5,
                }}
              >
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ fontWeight: 500 }}
                >
                  {card.label}
                </Typography>
                <Box
                  sx={{
                    width: 36,
                    height: 36,
                    borderRadius: 2,
                    bgcolor: card.accentBg,
                    color: card.accent,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Icon fontSize="small" />
                </Box>
              </Stack>

              <Typography variant="h4" sx={{ mb: 0.75, color: 'text.primary' }}>
                {card.value}
              </Typography>

              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: 'block', mb: card.progress !== null ? 1.25 : 0 }}
              >
                {card.subtitle}
              </Typography>

              {card.progress !== null ? (
                <LinearProgress
                  variant="determinate"
                  value={card.progress}
                  sx={{
                    height: 6,
                    borderRadius: 99,
                    bgcolor: '#F1F5F9',
                    '& .MuiLinearProgress-bar': {
                      borderRadius: 99,
                      bgcolor: card.accent,
                    },
                  }}
                />
              ) : null}
            </CardContent>
          </Card>
        );
      })}
    </Box>
  );
});
