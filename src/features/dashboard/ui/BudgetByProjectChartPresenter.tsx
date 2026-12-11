import { Box, Card, CardContent, Typography } from '@mui/material';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatCurrency } from '@/shared/lib/formatters';
import type { ProjectBudgetItem } from '../model/types';

interface BudgetByProjectChartPresenterProps {
  data: ProjectBudgetItem[];
}

export function BudgetByProjectChartPresenter({
  data,
}: BudgetByProjectChartPresenterProps) {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent sx={{ p: 2.5, height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ mb: 2 }}>
          <Typography variant="h6">Budget vs Spent by Project</Typography>
          <Typography variant="body2" color="text.secondary">
            Allocated budget compared against actual task spend
          </Typography>
        </Box>

        <Box sx={{ width: '100%', height: 260, minWidth: 0 }}>
          {data.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data}
                margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
                barGap={6}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="code"
                  tick={{ fontSize: 12, fill: '#64748B' }}
                  tickLine={false}
                  axisLine={{ stroke: '#E2E8F0' }}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: '#64748B' }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value: number) =>
                    value >= 1000 ? `$${Math.round(value / 1000)}k` : `$${value}`
                  }
                />
                <Tooltip
                  formatter={(value) => formatCurrency(Number(value ?? 0))}
                  labelFormatter={(label, payload) => {
                    const row = payload?.[0]?.payload as ProjectBudgetItem | undefined;
                    return row ? `${row.code} — ${row.name}` : String(label);
                  }}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    borderRadius: 10,
                    boxShadow: '0 8px 20px rgba(15, 23, 42, 0.08)',
                    fontSize: 13,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                <Bar
                  dataKey="budget"
                  name="Allocated Budget"
                  fill="#94A3B8"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={36}
                />
                <Bar
                  dataKey="spent"
                  name="Actual Spent"
                  fill="#2563EB"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={36}
                />
              </BarChart>
            </ResponsiveContainer>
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
                No project budget records found
              </Typography>
            </Box>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}
