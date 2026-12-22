import { memo } from 'react';
import { Box, Checkbox, Chip, Stack, Typography } from '@mui/material';
import { formatCurrency, formatDate } from '@/shared/lib/formatters';
import { TaskPriorityChip, TaskStatusChip } from '@/shared/ui/StatusChips';
import { perfTracker } from '../model/perfTracker';
import type { ProcessedLedgerRecord } from '../model/types';

export const GRID_COLUMNS =
  '48px minmax(230px, 1.8fr) 92px 114px 92px 104px 92px 68px 106px';

export interface DataGridRowProps {
  record: ProcessedLedgerRecord;
  isSelected: boolean;
  isHighlighted: boolean;
  offsetTop: number;
  height: number;
  onToggleSelect: (id: string) => void;
}

/**
 * OPTIMIZED VIRTUALIZED ROW:
 * Wrapped in React.memo with stable primitive/callback props so unrelated parent
 * updates trigger 0 row re-renders and only ~18 visible rows exist in the DOM.
 */
export const DataGridRow = memo(function DataGridRow({
  record,
  isSelected,
  isHighlighted,
  offsetTop,
  height,
  onToggleSelect,
}: DataGridRowProps) {
  perfTracker.recordRowRender();

  return (
    <Box
      role="row"
      data-testid="virtual-row"
      sx={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height,
        transform: `translateY(${offsetTop}px)`,
        display: 'grid',
        gridTemplateColumns: GRID_COLUMNS,
        alignItems: 'center',
        borderBottom: '1px solid',
        borderColor: 'divider',
        bgcolor: isSelected
          ? '#EFF6FF'
          : isHighlighted
            ? '#FEF2F2'
            : 'background.paper',
        '&:hover': {
          bgcolor: isSelected ? '#DBEAFE' : '#F8FAFC',
        },
        px: 0.5,
        boxSizing: 'border-box',
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'center' }}>
        <Checkbox
          size="small"
          checked={isSelected}
          onChange={() => onToggleSelect(record.id)}
          slotProps={{ input: { 'aria-label': `Select ${record.title}` } }}
        />
      </Box>

      <Box sx={{ minWidth: 0, pr: 1.5 }}>
        <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>
          {record.title}
        </Typography>
        <Stack direction="row" spacing={0.5} sx={{ mt: 0.2 }}>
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
      </Box>

      <Box>
        <Chip
          label={record.project.code}
          size="small"
          variant="outlined"
          sx={{ fontWeight: 600, fontSize: '0.73rem' }}
        />
      </Box>

      <Box>
        <TaskStatusChip status={record.status} />
      </Box>

      <Box>
        <TaskPriorityChip priority={record.priority} />
      </Box>

      <Box sx={{ textAlign: 'right', pr: 1.5 }}>
        <Typography variant="body2" color="text.secondary" noWrap>
          {record.loggedHours}h / {record.estimatedHours}h
        </Typography>
      </Box>

      <Box sx={{ textAlign: 'right', pr: 1.5 }}>
        <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>
          {formatCurrency(record.cost)}
        </Typography>
      </Box>

      <Box sx={{ textAlign: 'right', pr: 1 }}>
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
      </Box>

      <Box sx={{ textAlign: 'right', pr: 1.5 }}>
        <Typography variant="caption" color="text.secondary" noWrap>
          {formatDate(record.dueDate)}
        </Typography>
      </Box>
    </Box>
  );
});
