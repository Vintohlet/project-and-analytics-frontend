import { Box, Card, CardContent, Typography } from '@mui/material';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { TaskPriority } from '@/shared/ui/StatusChips';
import type { PriorityDistributionItem } from '../model/types';

interface TasksByPriorityChartPresenterProps {
  data: PriorityDistributionItem[];
}

const PRIORITY_STYLE: Record<TaskPriority, { label: string; color: string }> = {
  LOW: { label: 'Low', color: '#64748B' },
  MEDIUM: { label: 'Medium', color: '#0284C7' },
  HIGH: { label: 'High', color: '#D97706' },
  CRITICAL: { label: 'Critical', color: '#DC2626' },
};

export function TasksByPriorityChartPresenter({
  data,
}: TasksByPriorityChartPresenterProps) {
  const chartData = data.map((item) => ({
    priority: item.priority,
    label: PRIORITY_STYLE[item.priority].label,
    color: PRIORITY_STYLE[item.priority].color,
    count: item.count,
  }));

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent sx={{ p: 2.5, height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ mb: 2 }}>
          <Typography variant="h6">Tasks by Priority</Typography>
          <Typography variant="body2" color="text.secondary">
            Workload breakdown by urgency level
          </Typography>
        </Box>

        <Box sx={{ width: '100%', height: 260, minWidth: 0 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 12, fill: '#64748B' }}
                tickLine={false}
                axisLine={{ stroke: '#E2E8F0' }}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 12, fill: '#64748B' }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                cursor={{ fill: 'rgba(15, 23, 42, 0.04)' }}
                formatter={(value) => [`${Number(value ?? 0)} tasks`, 'Count']}
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  borderRadius: 10,
                  boxShadow: '0 8px 20px rgba(15, 23, 42, 0.08)',
                  fontSize: 13,
                }}
              />
              <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={44}>
                {chartData.map((entry) => (
                  <Cell key={entry.priority} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Box>
      </CardContent>
    </Card>
  );
}
