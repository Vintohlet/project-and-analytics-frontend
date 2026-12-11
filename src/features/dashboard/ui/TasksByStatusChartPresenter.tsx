import { Box, Card, CardContent, Stack, Typography } from '@mui/material';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { TaskStatus } from '@/shared/ui/StatusChips';
import type { StatusDistributionItem } from '../model/types';

interface TasksByStatusChartPresenterProps {
  data: StatusDistributionItem[];
  totalTasks: number;
}

const STATUS_STYLE: Record<TaskStatus, { label: string; color: string }> = {
  TODO: { label: 'To Do', color: '#94A3B8' },
  IN_PROGRESS: { label: 'In Progress', color: '#2563EB' },
  IN_REVIEW: { label: 'In Review', color: '#7C3AED' },
  DONE: { label: 'Done', color: '#16A34A' },
  BLOCKED: { label: 'Blocked', color: '#DC2626' },
};

export function TasksByStatusChartPresenter({
  data,
  totalTasks,
}: TasksByStatusChartPresenterProps) {
  const chartData = data.map((item) => ({
    status: item.status,
    name: STATUS_STYLE[item.status].label,
    color: STATUS_STYLE[item.status].color,
    value: item.count,
  }));

  const nonZeroData = chartData.filter((item) => item.value > 0);

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent sx={{ p: 2.5, height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ mb: 1.5 }}>
          <Typography variant="h6">Tasks by Status</Typography>
          <Typography variant="body2" color="text.secondary">
            Current workflow distribution ({totalTasks} total)
          </Typography>
        </Box>

        <Box sx={{ position: 'relative', width: '100%', height: 210, minWidth: 0 }}>
          {nonZeroData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={nonZeroData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={58}
                    outerRadius={86}
                    paddingAngle={3}
                    strokeWidth={0}
                  >
                    {nonZeroData.map((entry) => (
                      <Cell key={entry.status} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E2E8F0',
                      borderRadius: 10,
                      boxShadow: '0 8px 20px rgba(15, 23, 42, 0.08)',
                      fontSize: 13,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <Box
                sx={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  pointerEvents: 'none',
                }}
              >
                <Typography variant="h5" sx={{ lineHeight: 1.1 }}>
                  {totalTasks}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Tasks
                </Typography>
              </Box>
            </>
          ) : (
            <Box
              sx={{
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Typography variant="body2" color="text.secondary">
                No tasks available for this selection
              </Typography>
            </Box>
          )}
        </Box>

        <Stack spacing={0.75} sx={{ mt: 1.5 }}>
          {chartData.map((item) => {
            const pct =
              totalTasks > 0 ? Math.round((item.value / totalTasks) * 100) : 0;
            return (
              <Stack
                key={item.status}
                direction="row"
                sx={{ justifyContent: 'space-between', alignItems: 'center' }}
              >
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                  <Box
                    sx={{
                      width: 10,
                      height: 10,
                      borderRadius: '50%',
                      bgcolor: item.color,
                      flexShrink: 0,
                    }}
                  />
                  <Typography variant="body2" color="text.primary">
                    {item.name}
                  </Typography>
                </Stack>
                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                  {item.value} ({pct}%)
                </Typography>
              </Stack>
            );
          })}
        </Stack>
      </CardContent>
    </Card>
  );
}
