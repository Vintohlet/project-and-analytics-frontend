import { useState } from 'react';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import {
  Box,
  Button,
  Card,
  CardContent,
  Skeleton,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import { getApiErrorMessage } from '@/shared/api/httpClient';
import { ErrorState } from '@/shared/ui/ErrorState';
import {
  useDeleteNotificationMutation,
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
  useNotificationsQuery,
} from '../model/useNotifications';
import { NotificationItemPresenter } from './NotificationItemPresenter';

type FilterMode = 'all' | 'unread';

export function NotificationsContainer() {
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [busyId, setBusyId] = useState<string | null>(null);

  const unreadOnly = filterMode === 'unread';
  const notificationsQuery = useNotificationsQuery(unreadOnly);

  const markReadMutation = useMarkNotificationReadMutation();
  const markAllReadMutation = useMarkAllNotificationsReadMutation();
  const deleteMutation = useDeleteNotificationMutation();

  const items = notificationsQuery.data?.items ?? [];
  const unreadCount = notificationsQuery.data?.meta.unreadCount ?? 0;

  return (
    <Stack spacing={3}>
      {/* Header & Actions */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{
          justifyContent: 'space-between',
          alignItems: { xs: 'stretch', sm: 'center' },
        }}
      >
        <Box>
          <Typography variant="h5">Notifications</Typography>
          <Typography variant="body2" color="text.secondary">
            {unreadCount > 0
              ? `You have ${unreadCount} unread notification${unreadCount === 1 ? '' : 's'}`
              : 'You are all caught up'}
          </Typography>
        </Box>

        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
          <ToggleButtonGroup
            size="small"
            exclusive
            value={filterMode}
            onChange={(_event, next: FilterMode | null) => {
              if (next) setFilterMode(next);
            }}
            aria-label="Filter notifications"
            sx={{ bgcolor: 'background.paper' }}
          >
            <ToggleButton value="all" sx={{ px: 2 }}>
              All
            </ToggleButton>
            <ToggleButton value="unread" sx={{ px: 2 }}>
              Unread ({unreadCount})
            </ToggleButton>
          </ToggleButtonGroup>

          <Button
            variant="outlined"
            startIcon={<DoneAllIcon />}
            disabled={unreadCount === 0 || markAllReadMutation.isPending}
            onClick={() => markAllReadMutation.mutate()}
            sx={{ bgcolor: 'background.paper' }}
          >
            Mark All Read
          </Button>
        </Stack>
      </Stack>

      {/* Content */}
      {notificationsQuery.isLoading ? (
        <Stack spacing={1.5}>
          {[0, 1, 2, 3].map((item) => (
            <Skeleton key={item} variant="rounded" height={96} sx={{ borderRadius: 3 }} />
          ))}
        </Stack>
      ) : notificationsQuery.isError ? (
        <ErrorState
          title="Unable to load notifications"
          message={getApiErrorMessage(notificationsQuery.error)}
          onRetry={() => {
            void notificationsQuery.refetch();
          }}
        />
      ) : items.length === 0 ? (
        <Card>
          <CardContent sx={{ py: 6, textAlign: 'center' }}>
            <NotificationsNoneIcon
              sx={{ fontSize: 44, color: 'text.secondary', mb: 1 }}
            />
            <Typography variant="h6" gutterBottom>
              {unreadOnly ? 'No unread notifications' : 'No notifications yet'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {unreadOnly
                ? 'Switch to "All" to view previous activity updates.'
                : 'Workspace alerts will appear here when projects or tasks change.'}
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <Stack spacing={1.5}>
          {items.map((notification) => (
            <NotificationItemPresenter
              key={notification.id}
              notification={notification}
              isBusy={busyId === notification.id}
              onMarkRead={(id) => {
                setBusyId(id);
                markReadMutation.mutate(id, {
                  onSettled: () => setBusyId(null),
                });
              }}
              onDelete={(id) => {
                setBusyId(id);
                deleteMutation.mutate(id, {
                  onSettled: () => setBusyId(null),
                });
              }}
            />
          ))}
        </Stack>
      )}
    </Stack>
  );
}
