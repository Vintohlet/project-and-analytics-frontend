import { Checkbox, Chip, Stack, TableCell, TableRow, Typography } from '@mui/material';
import { formatCurrency, formatDate } from '@/shared/lib/formatters';
import { TaskPriorityChip, TaskStatusChip } from '@/shared/ui/StatusChips';
import { perfTracker } from '../model/perfTracker';
import type { ProcessedLedgerRecord } from '../model/types';

export interface DataGridRowProps {
  record: ProcessedLedgerRecord;
  isSelected: boolean;
  highlightCritical: boolean;
  onToggleSelect: (id: string) => void;
}

/**
 * INITIAL (UNOPTIMIZED) ROW:
 * Deliberately NOT wrapped in React.memo — re-renders on every parent state update.
 */
export function DataGridRow({
  record,
  isSelected,
  highlightCritical,
  onToggleSelect,
}: DataGridRowProps) {
  perfTracker.recordRowRender();

  const isHighlighted = highlightCritical && record.priority === 'CRITICAL';

  return (
    <TableRow
      hover
      selected={isSelected}
      sx={{
        bgcolor: isHighlighted ? '#FEF2F2' : undefined,
        '& td': { py: 0.9, px: 1.5 },
      }}
    >
      <TableCell padding="checkbox">
        <Checkbox
          size="small"
          checked={isSelected}
          onChange={() => onToggleSelect(record.id)}
          slotProps={{ input: { 'aria-label': `Select ${record.title}` } }}
        />
      </TableCell>
      <TableCell sx={{ maxWidth: 280 }}>
        <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>
          {record.title}
        </Typography>
        <Stack direction="row" spacing={0.5} sx={{ mt: 0.25 }}>
          {record.tags.slice(0, 2).map((tag) => (
            <Chip
              key={tag}
              label={tag}
              size="small"
              sx={{
                height: 18,
                fontSize: '0.68rem',
                bgcolor: '#F1F5F9',
                color: 'text.secondary',
              }}
            />
          ))}
        </Stack>
      </TableCell>
      <TableCell>
        <Chip
          label={record.project.code}
          size="small"
          variant="outlined"
          sx={{ fontWeight: 600, fontSize: '0.73rem' }}
        />
      </TableCell>
      <TableCell>
        <TaskStatusChip status={record.status} />
      </TableCell>
      <TableCell>
        <TaskPriorityChip priority={record.priority} />
      </TableCell>
      <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
        <Typography variant="body2" color="text.secondary">
          {record.loggedHours}h / {record.estimatedHours}h
        </Typography>
      </TableCell>
      <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {formatCurrency(record.cost)}
        </Typography>
      </TableCell>
      <TableCell align="right">
        <Chip
          label={`${record.riskScore}`}
          size="small"
          sx={{
            minWidth: 42,
            fontWeight: 700,
            fontSize: '0.74rem',
            bgcolor:
              record.riskScore >= 70
                ? '#FEE2E2'
                : record.riskScore >= 45
                  ? '#FEF3C7'
                  : '#DCFCE7',
            color:
              record.riskScore >= 70
                ? '#B91C1C'
                : record.riskScore >= 45
                  ? '#B45309'
                  : '#15803D',
          }}
        />
      </TableCell>
      <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
        <Typography variant="caption" color="text.secondary">
          {formatDate(record.dueDate)}
        </Typography>
      </TableCell>
    </TableRow>
  );
}
