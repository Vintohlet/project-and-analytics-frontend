import { type MouseEvent, useState } from 'react';
import ChecklistIcon from '@mui/icons-material/Checklist';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import FolderOutlinedIcon from '@mui/icons-material/FolderOutlined';
import InsightsIcon from '@mui/icons-material/Insights';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import LogoutIcon from '@mui/icons-material/Logout';
import MenuIcon from '@mui/icons-material/Menu';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';
import ViewListIcon from '@mui/icons-material/ViewList';
import {
  AppBar,
  Avatar,
  Badge,
  Box,
  ButtonBase,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Skeleton,
  Stack,
  Toolbar,
  Tooltip,
  Typography,
} from '@mui/material';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/app/store/hooks';
import {
  setMobileSidebarOpen,
  toggleMobileSidebar,
} from '@/app/store/slices/uiSlice';
import { useCurrentUserQuery, useLogout } from '@/features/auth';
import { getInitials } from '@/shared/lib/formatters';

const SIDEBAR_WIDTH = 248;

interface NavItem {
  label: string;
  path: string;
  icon: typeof DashboardOutlinedIcon;
  showUnreadBadge?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', path: '/dashboard', icon: DashboardOutlinedIcon },
  { label: 'Projects', path: '/projects', icon: FolderOutlinedIcon },
  { label: 'Tasks', path: '/tasks', icon: ChecklistIcon },
  { label: 'Data Grid (2.5k)', path: '/data-grid', icon: ViewListIcon },
  {
    label: 'Notifications',
    path: '/notifications',
    icon: NotificationsNoneIcon,
    showUnreadBadge: true,
  },
];

function getPageTitle(pathname: string): string {
  if (pathname.startsWith('/dashboard')) return 'Dashboard & Analytics';
  if (pathname.startsWith('/projects/')) return 'Project Details';
  if (pathname.startsWith('/projects')) return 'Projects';
  if (pathname.startsWith('/tasks')) return 'Tasks';
  if (pathname.startsWith('/data-grid')) return 'Enterprise Data Grid';
  if (pathname.startsWith('/notifications')) return 'Notifications';
  if (pathname.startsWith('/profile')) return 'Profile & Settings';
  return 'Workspace';
}

export function AppShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const mobileOpen = useAppSelector((state) => state.ui.mobileSidebarOpen);

  const { data: user, isLoading: isUserLoading } = useCurrentUserQuery();
  const handleLogout = useLogout();

  const [profileAnchorEl, setProfileAnchorEl] = useState<HTMLElement | null>(
    null,
  );
  const profileMenuOpen = Boolean(profileAnchorEl);

  const unreadCount = user?.unreadNotifications ?? 0;
  const pageTitle = getPageTitle(location.pathname);

  const handleOpenProfileMenu = (event: MouseEvent<HTMLElement>) => {
    setProfileAnchorEl(event.currentTarget);
  };

  const handleCloseProfileMenu = () => {
    setProfileAnchorEl(null);
  };

  const handleNavigate = (path: string) => {
    navigate(path);
    dispatch(setMobileSidebarOpen(false));
  };

  const sidebarContent = (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'background.paper',
      }}
    >
      <Toolbar sx={{ px: 2.5, gap: 1.5, minHeight: 64 }}>
        <Box
          sx={{
            width: 34,
            height: 34,
            borderRadius: 2,
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <InsightsIcon fontSize="small" />
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.2 }} noWrap>
            NexusHub
          </Typography>
          <Typography
            variant="caption"
            color="text.secondary"
            noWrap
            sx={{ display: 'block' }}
          >
            Projects & Analytics
          </Typography>
        </Box>
      </Toolbar>

      <Divider />

      <Box sx={{ px: 1.5, py: 2, flexGrow: 1 }}>
        <Typography
          variant="overline"
          color="text.secondary"
          sx={{ px: 1.5, mb: 0.5, display: 'block', fontWeight: 600 }}
        >
          Workspace
        </Typography>

        <List disablePadding sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              location.pathname === item.path ||
              location.pathname.startsWith(`${item.path}/`);

            return (
              <ListItemButton
                key={item.path}
                selected={isActive}
                onClick={() => handleNavigate(item.path)}
                sx={{
                  borderRadius: 2,
                  px: 1.5,
                  py: 1,
                  color: isActive ? 'primary.main' : 'text.secondary',
                  bgcolor: isActive ? 'rgba(37, 99, 235, 0.08)' : 'transparent',
                  '&.Mui-selected': {
                    bgcolor: 'rgba(37, 99, 235, 0.08)',
                    '&:hover': {
                      bgcolor: 'rgba(37, 99, 235, 0.12)',
                    },
                  },
                  '&:hover': {
                    bgcolor: 'rgba(15, 23, 42, 0.04)',
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 36,
                    color: isActive ? 'primary.main' : 'text.secondary',
                  }}
                >
                  {item.showUnreadBadge ? (
                    <Badge
                      badgeContent={unreadCount}
                      color="error"
                      max={99}
                      invisible={unreadCount === 0}
                    >
                      <Icon fontSize="small" />
                    </Badge>
                  ) : (
                    <Icon fontSize="small" />
                  )}
                </ListItemIcon>
                <ListItemText
                  primary={item.label}
                  slotProps={{
                    primary: {
                      variant: 'body2',
                      sx: { fontWeight: isActive ? 600 : 500 },
                    },
                  }}
                />
              </ListItemButton>
            );
          })}
        </List>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Mobile Sidebar */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() => dispatch(setMobileSidebarOpen(false))}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': {
            width: SIDEBAR_WIDTH,
            boxSizing: 'border-box',
            borderRight: '1px solid',
            borderColor: 'divider',
          },
        }}
      >
        {sidebarContent}
      </Drawer>

      {/* Desktop Sidebar */}
      <Drawer
        variant="permanent"
        open
        sx={{
          display: { xs: 'none', md: 'block' },
          width: SIDEBAR_WIDTH,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: SIDEBAR_WIDTH,
            boxSizing: 'border-box',
            borderRight: '1px solid',
            borderColor: 'divider',
          },
        }}
      >
        {sidebarContent}
      </Drawer>

      {/* Main Column */}
      <Box
        sx={{
          flexGrow: 1,
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Top Header */}
        <AppBar
          position="sticky"
          color="inherit"
          sx={{
            bgcolor: 'background.paper',
            borderBottom: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Toolbar sx={{ minHeight: 64, px: { xs: 2, sm: 3 }, gap: 1.5 }}>
            <IconButton
              aria-label="Toggle navigation menu"
              edge="start"
              onClick={() => dispatch(toggleMobileSidebar())}
              sx={{ display: { md: 'none' } }}
            >
              <MenuIcon />
            </IconButton>

            <Typography variant="h6" sx={{ flexGrow: 1, color: 'text.primary' }} noWrap>
              {pageTitle}
            </Typography>

            <Tooltip title="Notifications">
              <IconButton
                aria-label="Open notifications"
                onClick={() => handleNavigate('/notifications')}
                sx={{ color: 'text.secondary' }}
              >
                <Badge
                  badgeContent={unreadCount}
                  color="error"
                  max={99}
                  invisible={unreadCount === 0}
                >
                  <NotificationsNoneIcon />
                </Badge>
              </IconButton>
            </Tooltip>

            {isUserLoading ? (
              <Skeleton variant="rounded" width={140} height={36} />
            ) : (
              <ButtonBase
                onClick={handleOpenProfileMenu}
                aria-label="Open profile menu"
                aria-controls={profileMenuOpen ? 'profile-menu' : undefined}
                aria-haspopup="true"
                aria-expanded={profileMenuOpen ? 'true' : undefined}
                sx={{
                  borderRadius: 2,
                  px: 1,
                  py: 0.5,
                  gap: 1,
                  border: '1px solid',
                  borderColor: profileMenuOpen ? 'primary.main' : 'divider',
                  bgcolor: 'background.paper',
                  '&:hover': {
                    bgcolor: 'rgba(15, 23, 42, 0.03)',
                  },
                }}
              >
                <Avatar
                  src={user?.avatarUrl ?? undefined}
                  alt={user?.fullName ?? 'User'}
                  sx={{
                    width: 30,
                    height: 30,
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    bgcolor: 'primary.main',
                  }}
                >
                  {getInitials(user?.fullName)}
                </Avatar>
                <Box
                  sx={{
                    display: { xs: 'none', sm: 'block' },
                    textAlign: 'left',
                    maxWidth: 150,
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{ fontWeight: 600, lineHeight: 1.2 }}
                    noWrap
                  >
                    {user?.fullName ?? 'Account'}
                  </Typography>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: 'block', lineHeight: 1.1 }}
                    noWrap
                  >
                    @{user?.username ?? 'user'}
                  </Typography>
                </Box>
                <KeyboardArrowDownIcon
                  fontSize="small"
                  sx={{ color: 'text.secondary' }}
                />
              </ButtonBase>
            )}

            <Menu
              id="profile-menu"
              anchorEl={profileAnchorEl}
              open={profileMenuOpen}
              onClose={handleCloseProfileMenu}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              transformOrigin={{ vertical: 'top', horizontal: 'right' }}
              slotProps={{
                paper: {
                  sx: {
                    mt: 1,
                    minWidth: 220,
                    border: '1px solid',
                    borderColor: 'divider',
                    boxShadow: '0 10px 25px rgba(15, 23, 42, 0.08)',
                  },
                },
              }}
            >
              <Stack sx={{ px: 2, py: 1.25 }} spacing={0.25}>
                <Typography variant="subtitle2" sx={{ fontWeight: 600 }} noWrap>
                  {user?.fullName ?? 'User'}
                </Typography>
                <Typography variant="caption" color="text.secondary" noWrap>
                  {user?.email ?? ''}
                </Typography>
              </Stack>

              <Divider />

              <MenuItem
                onClick={() => {
                  handleCloseProfileMenu();
                  handleNavigate('/profile');
                }}
                sx={{ py: 1, gap: 1.25 }}
              >
                <PersonOutlinedIcon fontSize="small" color="action" />
                <Typography variant="body2">Profile & Settings</Typography>
              </MenuItem>

              <Divider />

              <MenuItem
                onClick={() => {
                  handleCloseProfileMenu();
                  handleLogout();
                }}
                sx={{ py: 1, gap: 1.25, color: 'error.main' }}
              >
                <LogoutIcon fontSize="small" />
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  Sign Out
                </Typography>
              </MenuItem>
            </Menu>
          </Toolbar>
        </AppBar>

        {/* Main Content */}
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            p: { xs: 2, sm: 3 },
            maxWidth: 1440,
            width: '100%',
            mx: 'auto',
          }}
        >
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
