import { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ActivityTimelinePoint } from '../model/types';

type TimelineMetric = 'tasks' | 'hours';

interface ActivityTimelineChartPresenterProps {
  data: ActivityTimelinePoint[];
}

function formatShortDate(isoDay: string): string {
  const date = new Date(`${isoDay}T00:00:00Z`);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function ActivityTimelineChartPresenter({
  data,
}: ActivityTimelineChartPresenterProps) {
  const [metric, setMetric] = useState<TimelineMetric>('tasks');

  const chartData = data.map((point) => ({
    ...point,
    label: formatShortDate(point.date),
  }));

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent sx={{ p: 2.5, height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          sx={{
            justifyContent: 'space-between',
            alignItems: { xs: 'flex-start', sm: 'center' },
            mb: 2,
          }}
        >
          <Box>
            <Typography variant="h6">14-Day Activity Timeline</Typography>
            <Typography variant="body2" color="text.secondary">
              {metric === 'tasks'
                ? 'Daily created vs completed tasks across the workspace'
                : 'Daily hours logged across active tasks'}
            </Typography>
          </Box>

          <ToggleButtonGroup
            size="small"
            exclusive
            value={metric}
            onChange={(_event, nextValue: TimelineMetric | null) => {
              if (nextValue) setMetric(nextValue);
            }}
            aria-label="Activity chart metric"
          >
            <ToggleButton value="tasks" sx={{ px: 1.5, py: 0.5, fontSize: '0.78rem' }}>
              Tasks
            </ToggleButton>
            <ToggleButton value="hours" sx={{ px: 1.5, py: 0.5, fontSize: '0.78rem' }}>
              Hours
            </ToggleButton>
          </ToggleButtonGroup>
        </Stack>

        <Box sx={{ width: '100%', height: 280, minWidth: 0 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{ top: 10, right: 16, left: -12, bottom: 0 }}
            >
              <defs>
                <linearGradient id="createdFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563EB" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="completedFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#16A34A" stopOpacity={0.24} />
                  <stop offset="95%" stopColor="#16A34A" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="hoursFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 12, fill: '#64748B' }}
                tickLine={false}
                axisLine={{ stroke: '#E2E8F0' }}
                interval="preserveStartEnd"
                minTickGap={20}
              />
              <YAxis
                allowDecimals={metric === 'hours'}
                tick={{ fontSize: 12, fill: '#64748B' }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  borderRadius: 10,
                  boxShadow: '0 8px 20px rgba(15, 23, 42, 0.08)',
                  fontSize: 13,
                }}
              />
              <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />

              {metric === 'tasks' ? (
                <>
                  <Area
                    type="monotone"
                    dataKey="created"
                    name="Created Tasks"
                    stroke="#2563EB"
                    strokeWidth={2}
                    fill="url(#createdFill)"
                  />
                  <Area
                    type="monotone"
                    dataKey="completed"
                    name="Completed Tasks"
                    stroke="#16A34A"
                    strokeWidth={2}
                    fill="url(#completedFill)"
                  />
                </>
              ) : (
                <Area
                  type="monotone"
                  dataKey="hoursLogged"
                  name="Hours Logged"
                  stroke="#7C3AED"
                  strokeWidth={2}
                  fill="url(#hoursFill)"
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        </Box>
      </CardContent>
    </Card>
  );
}
