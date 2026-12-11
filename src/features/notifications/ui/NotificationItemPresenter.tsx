import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import DoneIcon from '@mui/icons-material/Done';
import ErrorOutlinedIcon from '@mui/icons-material/ErrorOutlined';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';
import {
  Box,
  Card,
  CardContent,
  Chip,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import { formatDate } from '@/shared/lib/formatters';
import type { NotificationItem, NotificationType } from '../model/types';

const TYPE_STYLE: Record<
  NotificationType,
  { color: string; bg: string; icon: typeof InfoOutlinedIcon }
> = {
  INFO: { color: '#0284C7', bg: '#E0F2FE', icon: InfoOutlinedIcon },
  SUCCESS: { color: '#16A34A', bg: '#DCFCE7', icon: CheckCircleOutlinedIcon },
  WARNING: { color: '#D97706', bg: '#FEF3C7', icon: WarningAmberOutlinedIcon },
  ERROR: { color: '#DC2626', bg: '#FEE2E2', icon: ErrorOutlinedIcon },
};

interface NotificationItemPresenterProps {
  notification: NotificationItem;
  isBusy: boolean;
  onMarkRead: (id: string) => void;
  onDelete: (id: string) => void;
}

export function NotificationItemPresenter({
  notification,
  isBusy,
  onMarkRead,
  onDelete,
}: NotificationItemPresenterProps) {
  const style = TYPE_STYLE[notification.type];
  const Icon = style.icon;

  return (
    <Card
      sx={{
        borderLeft: notification.isRead ? '1px solid #E2E8F0' : '4px solid #2563EB',
        bgcolor: notification.isRead ? 'background.paper' : '#F8FAFF',
        transition: 'background-color 0.15s ease',
      }}
    >
      <CardContent sx={{ p: 2.25, '&:last-child': { pb: 2.25 } }}>
        <Stack
          direction="row"
          spacing={2}
          sx={{ alignItems: 'flex-start', justifyContent: 'space-between' }}
        >
          <Stack direction="row" spacing={1.75} sx={{ alignItems: 'flex-start', minWidth: 0 }}>
            <Box
              sx={{
                width: 38,
                height: 38,
                borderRadius: 2,
                bgcolor: style.bg,
                color: style.color,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                mt: 0.25,
              }}
            >
              <Icon fontSize="small" />
            </Box>

            <Box sx={{ minWidth: 0 }}>
              <Stack
                direction="row"
                spacing={1}
                sx={{ alignItems: 'center', flexWrap: 'wrap', mb: 0.35 }}
              >
                <Typography
                  variant="subtitle2"
                  sx={{ fontWeight: notification.isRead ? 600 : 700 }}
                >
                  {notification.title}
                </Typography>
                {!notification.isRead ? (
                  <Chip
                    label="Unread"
                    size="small"
                    color="primary"
                    sx={{ height: 20, fontSize: '0.7rem', fontWeight: 600 }}
                  />
                ) : null}
              </Stack>

              <Typography variant="body2" color="text.secondary" sx={{ mb: 0.75 }}>
                {notification.message}
              </Typography>

              <Typography variant="caption" color="text.secondary">
                {formatDate(notification.createdAt)}
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={0.5} sx={{ flexShrink: 0 }}>
            {!notification.isRead ? (
              <Tooltip title="Mark as read">
                <span>
                  <IconButton
                    size="small"
                    color="primary"
                    disabled={isBusy}
                    aria-label={`Mark "${notification.title}" as read`}
                    onClick={() => onMarkRead(notification.id)}
                  >
                    <DoneIcon fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>
            ) : null}

            <Tooltip title="Delete notification">
              <span>
                <IconButton
                  size="small"
                  color="error"
                  disabled={isBusy}
                  aria-label={`Delete "${notification.title}"`}
                  onClick={() => onDelete(notification.id)}
                >
                  <DeleteOutlinedIcon fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}
